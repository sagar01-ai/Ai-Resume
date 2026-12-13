import os
import re
import bcrypt
from fastapi import APIRouter, Depends, HTTPException
from google.auth.transport import requests
from google.oauth2 import id_token
from pydantic import BaseModel
from utils.config import settings
from utils.database import get_db
from utils.security import create_access_token, get_current_user_email

router = APIRouter()

_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def get_users_collection():
    return get_db()["users"]


def normalize_email(email: str) -> str:
    return email.strip().lower()


def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")


def verify_password(password: str, stored_hash: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode("utf-8"), stored_hash.encode("utf-8"))
    except (ValueError, TypeError):
        return False


class UserCreate(BaseModel):
    email: str
    password: str
    full_name: str


class UserLogin(BaseModel):
    email: str
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str
    full_name: str
    email: str
    domain: str | None = None


class DomainUpdate(BaseModel):
    domain: str


class GoogleAuth(BaseModel):
    token: str


@router.post("/google", response_model=Token)
async def google_auth(auth_data: GoogleAuth):
    try:
        client_id = settings.GOOGLE_CLIENT_ID or os.getenv("GOOGLE_CLIENT_ID", "")
        if not client_id or client_id == "YOUR_GOOGLE_CLIENT_ID":
            raise HTTPException(
                status_code=503,
                detail="Google login is not configured. Use email and password instead.",
            )

        idinfo = id_token.verify_oauth2_token(auth_data.token, requests.Request(), client_id)

        email = normalize_email(idinfo.get("email", ""))
        full_name = idinfo.get("name", idinfo.get("given_name", "User"))

        if not email:
            raise HTTPException(status_code=400, detail="Google token missing email")

        users_collection = get_users_collection()
        db_user = await users_collection.find_one({"email": email})

        if not db_user:
            hashed_password = hash_password(os.urandom(32).hex())
            db_user = {
                "email": email,
                "full_name": full_name,
                "password": hashed_password,
                "auth_provider": "google",
            }
            await users_collection.insert_one(db_user)

        token = create_access_token(db_user["email"])
        return {
            "access_token": token,
            "token_type": "bearer",
            "full_name": db_user.get("full_name", full_name),
            "email": db_user["email"],
            "domain": db_user.get("domain"),
        }

    except ValueError:
        raise HTTPException(status_code=401, detail="Invalid Google token")
    except HTTPException:
        raise
    except Exception as e:
        print(f"Google Login Error: {e}")
        raise HTTPException(status_code=500, detail="Google login failed. Please try again.")


@router.post("/register", response_model=Token)
async def register(user: UserCreate):
    email = normalize_email(user.email)
    full_name = user.full_name.strip()

    if not _EMAIL_RE.match(email):
        raise HTTPException(status_code=400, detail="Please enter a valid email address")
    if not full_name:
        raise HTTPException(status_code=400, detail="Full name is required")
    if len(user.password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters")

    try:
        users_collection = get_users_collection()
        existing_user = await users_collection.find_one({"email": email})
        if existing_user:
            raise HTTPException(
                status_code=400,
                detail="An account with this email already exists. Please sign in instead.",
            )

        hashed_password = hash_password(user.password)
        new_user = {
            "email": email,
            "full_name": full_name,
            "password": hashed_password,
            "auth_provider": "local",
        }
        await users_collection.insert_one(new_user)

        token = create_access_token(email)
        return {
            "access_token": token,
            "token_type": "bearer",
            "full_name": new_user["full_name"],
            "email": email,
            "domain": None,
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"Registration Error: {e}")
        raise HTTPException(
            status_code=500,
            detail="Database error during registration. Please check backend logs.",
        )


@router.post("/login", response_model=Token)
async def login(user: UserLogin):
    email = normalize_email(user.email)

    try:
        users_collection = get_users_collection()
        db_user = await users_collection.find_one({"email": email})
        if not db_user:
            raise HTTPException(status_code=401, detail="Invalid email or password")

        stored_password = db_user.get("password")
        if not stored_password or not verify_password(user.password, stored_password):
            if db_user.get("auth_provider") == "google":
                raise HTTPException(
                    status_code=401,
                    detail="This account uses Google sign-in. Please use the Google button to log in.",
                )
            raise HTTPException(status_code=401, detail="Invalid email or password")

        token = create_access_token(email)
        return {
            "access_token": token,
            "token_type": "bearer",
            "full_name": db_user["full_name"],
            "email": db_user["email"],
            "domain": db_user.get("domain"),
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"Login Error: {e}")
        raise HTTPException(
            status_code=500,
            detail="Database error during login. Please check backend logs.",
        )


@router.get("/me")
async def get_me(email: str = Depends(get_current_user_email)):
    try:
        users_collection = get_users_collection()
        db_user = await users_collection.find_one({"email": email})
        if not db_user:
            raise HTTPException(status_code=401, detail="User not found")
        return {
            "email": db_user["email"],
            "full_name": db_user["full_name"],
            "domain": db_user.get("domain"),
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"Profile lookup error: {e}")
        raise HTTPException(status_code=500, detail="Failed to load user profile")


@router.put("/domain")
async def update_domain(
    domain_data: DomainUpdate,
    email: str = Depends(get_current_user_email),
):
    domain = domain_data.domain.strip()
    if not domain:
        raise HTTPException(status_code=400, detail="Domain cannot be empty")
    try:
        users_collection = get_users_collection()
        result = await users_collection.update_one(
            {"email": email},
            {"$set": {"domain": domain}},
        )
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="User not found")

        return {"msg": "Domain updated successfully", "domain": domain}
    except HTTPException:
        raise
    except Exception as e:
        print(f"Domain Update Error: {e}")
        raise HTTPException(status_code=500, detail="Failed to update domain")
