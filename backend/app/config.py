from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "postgresql+psycopg://pixelhub:pixelhub@localhost:5432/pixelhub"
    secret_key: str = "change-me-in-.env"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24
    cors_origins: list[str] = ["http://localhost:3000"]

    environment: str = "development"
    sentry_dsn: str | None = None
    sentry_traces_sample_rate: float = 0.2


@lru_cache
def get_settings() -> Settings:
    return Settings()
