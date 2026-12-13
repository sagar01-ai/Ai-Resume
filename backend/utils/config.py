from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parent.parent
ENV_FILE = BACKEND_DIR / ".env"


class Settings(BaseSettings):
    MONGO_URI: str = "mongodb://127.0.0.1:27017"
    DB_NAME: str = "careerpilot"
    DB_MODE: str = "auto"  # "auto" (MongoDB with SQLite fallback), "mongodb", or "sqlite"
    SQLITE_DB_PATH: str = str(BACKEND_DIR / "data" / "careerpilot.db")

    SECRET_KEY: str = "change_this_to_a_secure_random_32_byte_secret_key"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days

    OPENAI_API_KEY: str = ""
    GROQ_API_KEY: str = ""
    GOOGLE_CLIENT_ID: str = ""
    CORS_ORIGINS: str = "*"

    model_config = SettingsConfigDict(
        env_file=str(ENV_FILE),
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()
