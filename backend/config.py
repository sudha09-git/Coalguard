from pydantic_settings import BaseSettings
from typing import Optional
import os


class Settings(BaseSettings):
    # Database
    DATABASE_URL: str = "postgresql://postgres:Purnima_09@localhost:5432/coalguard"

    # JWT
    JWT_SECRET: str = "coalguard-super-secret-jwt-key-change-in-production"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 480

    # IBM watsonx
    IBM_CLOUD_API_KEY: Optional[str] = None
    IBM_PROJECT_ID: Optional[str] = None
    IBM_REGION: str = "us-south"
    IBM_GRANITE_MODEL: str = "ibm/granite-13b-instruct-v2"

    # Vector DB
    VECTOR_DB_URL: Optional[str] = None

    # App
    APP_NAME: str = "CoalGuard AI"
    DEBUG: bool = True
    DEMO_MODE: bool = True

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()
