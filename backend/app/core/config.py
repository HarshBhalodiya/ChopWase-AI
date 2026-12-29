from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    DATABASE_URL: str = "postgresql+asyncpg://chopwase:chopwase_dev@localhost:5433/chopwase"
    JWT_SECRET_KEY: str = "change-me-in-production-use-a-32-byte-secret"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    API_VERSION: str = "0.1.0"


settings = Settings()