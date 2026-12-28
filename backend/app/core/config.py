from functools import lru_cache
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]
ROOT_DIR = BACKEND_DIR.parent


class Settings(BaseSettings):
    APP_NAME: str = "Indus Electronics Catalogue Assistant"
    API_PREFIX: str = "/indus"
    GROQ_API_KEY: str = ""
    MODEL_NAME: str = "qwen/qwen3.8-27b"
    GROQ_MODEL: str = ""
    ALLOWED_ORIGINS: str = "*"

    model_config = SettingsConfigDict(
        env_file=(str(ROOT_DIR / ".env.local"), str(BACKEND_DIR / ".env")),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def active_model(self) -> str:
        return (self.MODEL_NAME or self.GROQ_MODEL or "qwen/qwen3.8-27b").strip()


@lru_cache
def get_settings() -> Settings:
    return Settings()
