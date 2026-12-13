import asyncio
import copy
import json
import sqlite3
import uuid
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Optional
from urllib.parse import urlparse

from motor.motor_asyncio import AsyncIOMotorClient
from utils.config import settings


@dataclass
class InsertOneResult:
    inserted_id: Any


@dataclass
class UpdateResult:
    matched_count: int
    modified_count: int
    upserted_id: Optional[Any] = None


@dataclass
class DeleteResult:
    deleted_count: int


def _matches_filter(doc: dict, filter_dict: dict) -> bool:
    for key, expected in (filter_dict or {}).items():
        if doc.get(key) != expected:
            return False
    return True


def _apply_update(doc: dict, update_dict: dict) -> dict:
    updated = copy.deepcopy(doc)
    for op, fields in (update_dict or {}).items():
        if op == "$set":
            for key, val in fields.items():
                if "." in key:
                    parts = key.split(".")
                    cursor = updated
                    for part in parts[:-1]:
                        if part not in cursor or not isinstance(cursor[part], dict):
                            cursor[part] = {}
                        cursor = cursor[part]
                    cursor[parts[-1]] = copy.deepcopy(val)
                else:
                    updated[key] = copy.deepcopy(val)
        elif op == "$push":
            for key, val in fields.items():
                existing = updated.get(key)
                if not isinstance(existing, list):
                    existing = []
                existing.append(copy.deepcopy(val))
                updated[key] = existing
    return updated


class SQLiteCollection:
    """Async Mongo-compatible collection backed by SQLite JSON documents."""

    def __init__(self, db: "SQLiteDatabase", name: str):
        self._db = db
        self._name = name
        self._unique_fields: set[str] = set()

    async def create_index(self, keys: Any, unique: bool = False, **kwargs) -> str:
        if unique:
            if isinstance(keys, str):
                self._unique_fields.add(keys)
            elif isinstance(keys, list):
                for item in keys:
                    if isinstance(item, tuple) and item:
                        self._unique_fields.add(item[0])
                    elif isinstance(item, str):
                        self._unique_fields.add(item)
        return f"idx_{self._name}"

    async def find_one(self, filter_dict: Optional[dict] = None) -> Optional[dict]:
        async with self._db.lock:
            rows = self._db.conn.execute(
                "SELECT data FROM documents WHERE collection = ?",
                (self._name,),
            ).fetchall()
            for (raw,) in rows:
                doc = json.loads(raw)
                if _matches_filter(doc, filter_dict or {}):
                    return doc
            return None

    async def insert_one(self, document: dict) -> InsertOneResult:
        async with self._db.lock:
            doc = copy.deepcopy(document)
            doc_id = str(doc.get("_id") or uuid.uuid4().hex)
            doc["_id"] = doc_id

            if self._unique_fields:
                rows = self._db.conn.execute(
                    "SELECT data FROM documents WHERE collection = ?",
                    (self._name,),
                ).fetchall()
                for (raw,) in rows:
                    existing = json.loads(raw)
                    for field in self._unique_fields:
                        if field in doc and existing.get(field) == doc.get(field):
                            raise ValueError(f"Duplicate key error on {self._name}.{field}")

            self._db.conn.execute(
                "INSERT INTO documents (collection, doc_id, data) VALUES (?, ?, ?)",
                (self._name, doc_id, json.dumps(doc)),
            )
            self._db.conn.commit()
            return InsertOneResult(inserted_id=doc_id)

    async def update_one(
        self, filter_dict: dict, update_dict: dict, upsert: bool = False
    ) -> UpdateResult:
        async with self._db.lock:
            rows = self._db.conn.execute(
                "SELECT doc_id, data FROM documents WHERE collection = ?",
                (self._name,),
            ).fetchall()

            for doc_id, raw in rows:
                doc = json.loads(raw)
                if _matches_filter(doc, filter_dict):
                    updated = _apply_update(doc, update_dict)
                    self._db.conn.execute(
                        "UPDATE documents SET data = ? WHERE collection = ? AND doc_id = ?",
                        (json.dumps(updated), self._name, doc_id),
                    )
                    self._db.conn.commit()
                    return UpdateResult(matched_count=1, modified_count=1)

            if upsert:
                base_doc = copy.deepcopy(filter_dict or {})
                new_doc = _apply_update(base_doc, update_dict)
                doc_id = str(new_doc.get("_id") or uuid.uuid4().hex)
                new_doc["_id"] = doc_id
                self._db.conn.execute(
                    "INSERT INTO documents (collection, doc_id, data) VALUES (?, ?, ?)",
                    (self._name, doc_id, json.dumps(new_doc)),
                )
                self._db.conn.commit()
                return UpdateResult(matched_count=0, modified_count=0, upserted_id=doc_id)

            return UpdateResult(matched_count=0, modified_count=0)

    async def delete_one(self, filter_dict: dict) -> DeleteResult:
        async with self._db.lock:
            rows = self._db.conn.execute(
                "SELECT doc_id, data FROM documents WHERE collection = ?",
                (self._name,),
            ).fetchall()
            for doc_id, raw in rows:
                doc = json.loads(raw)
                if _matches_filter(doc, filter_dict):
                    self._db.conn.execute(
                        "DELETE FROM documents WHERE collection = ? AND doc_id = ?",
                        (self._name, doc_id),
                    )
                    self._db.conn.commit()
                    return DeleteResult(deleted_count=1)
            return DeleteResult(deleted_count=0)

    async def count_documents(self, filter_dict: Optional[dict] = None) -> int:
        async with self._db.lock:
            rows = self._db.conn.execute(
                "SELECT data FROM documents WHERE collection = ?",
                (self._name,),
            ).fetchall()
            if not filter_dict:
                return len(rows)
            return sum(1 for (raw,) in rows if _matches_filter(json.loads(raw), filter_dict))


class SQLiteDatabase:
    def __init__(self, db_path: str):
        path = Path(db_path)
        path.parent.mkdir(parents=True, exist_ok=True)
        self.db_path = str(path)
        self.conn = sqlite3.connect(self.db_path, check_same_thread=False)
        self.conn.execute(
            """
            CREATE TABLE IF NOT EXISTS documents (
                collection TEXT NOT NULL,
                doc_id TEXT NOT NULL,
                data TEXT NOT NULL,
                PRIMARY KEY (collection, doc_id)
            )
            """
        )
        self.conn.commit()
        self.lock = asyncio.Lock()
        self._collections: dict[str, SQLiteCollection] = {}

    def __getitem__(self, name: str) -> SQLiteCollection:
        if name not in self._collections:
            self._collections[name] = SQLiteCollection(self, name)
        return self._collections[name]

    def close(self):
        self.conn.close()


_mongo_client: Optional[AsyncIOMotorClient] = None
_active_db: Any = None
_active_mode: str = "uninitialized"
_last_mongo_error: Optional[str] = None


def _mask_mongo_uri(uri: str) -> str:
    try:
        parsed = urlparse(uri)
        if parsed.password:
            return uri.replace(f":{parsed.password}@", ":***@")
    except Exception:
        pass
    return uri


async def init_db() -> Any:
    global _mongo_client, _active_db, _active_mode, _last_mongo_error

    mode = (settings.DB_MODE or "auto").lower().strip()
    if mode == "sqlite":
        _active_db = SQLiteDatabase(settings.SQLITE_DB_PATH)
        _active_mode = "sqlite"
        _last_mongo_error = None
        return _active_db

    try:
        client = AsyncIOMotorClient(settings.MONGO_URI, serverSelectionTimeoutMS=2000)
        await client.admin.command("ping")
        _mongo_client = client
        _active_db = client[settings.DB_NAME]
        _active_mode = "mongodb"
        _last_mongo_error = None
        print(f"[DB] Connected to MongoDB ({settings.DB_NAME})")
        return _active_db
    except Exception as exc:
        _last_mongo_error = str(exc)
        if mode == "mongodb":
            raise RuntimeError(f"MongoDB connection failed: {exc}") from exc
        print(
            f"[DB] MongoDB unavailable at {_mask_mongo_uri(settings.MONGO_URI)} ({exc}). "
            f"Using persistent local SQLite database at {settings.SQLITE_DB_PATH}."
        )
        _active_db = SQLiteDatabase(settings.SQLITE_DB_PATH)
        _active_mode = "sqlite"
        return _active_db


async def close_db():
    global _mongo_client, _active_db, _active_mode
    if _mongo_client is not None:
        _mongo_client.close()
        _mongo_client = None
    if isinstance(_active_db, SQLiteDatabase):
        _active_db.close()
    _active_db = None
    _active_mode = "uninitialized"


class _DatabaseProxy:
    def __getitem__(self, name: str):
        if _active_db is None:
            raise RuntimeError("Database is not initialized. Ensure init_db() ran on startup.")
        return _active_db[name]


_db_proxy = _DatabaseProxy()


def get_db():
    if _active_db is not None:
        return _active_db
    return _db_proxy


def get_db_status() -> dict:
    status = {
        "mode": _active_mode,
        "database_name": settings.DB_NAME,
    }
    if _active_mode == "mongodb":
        status["uri"] = _mask_mongo_uri(settings.MONGO_URI)
    elif _active_mode == "sqlite":
        status["sqlite_path"] = settings.SQLITE_DB_PATH
        if _last_mongo_error:
            status["mongo_fallback_reason"] = _last_mongo_error
    return status
