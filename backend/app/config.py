from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    anthropic_api_key: str
    database_url: str = "postgresql+asyncpg://admin:secret@db:5432/industrial_ki"

    class Config:
        env_file = ".env"

settings = Settings()
