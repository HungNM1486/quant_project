from functools import lru_cache
from pathlib import Path

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    # file sau ghi đè file trước: backend/.env được ưu tiên hơn .env ở thư mục gốc
    model_config = SettingsConfigDict(env_file=(BACKEND_DIR.parent / ".env", BACKEND_DIR / ".env"), extra="ignore")

    database_url: str
    fireant_token: SecretStr = SecretStr("")


@lru_cache
def get_settings() -> Settings:
    return Settings()
