"""Application configuration via environment variables."""

import os
from pathlib import Path
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # Database
    database_url: str = "sqlite:///./legalclarity.db"

    # AI
    mock_ai: bool = True
    openai_api_key: str = ""
    openai_model: str = "gpt-4o"

    # Auth
    jwt_secret: str = "dev-secret-change-in-production"
    jwt_algorithm: str = "HS256"
    jwt_expiry_hours: int = 24

    # Storage
    upload_dir: str = "./uploads"
    max_file_size_mb: int = 10

    # Server
    backend_host: str = "0.0.0.0"
    backend_port: int = 8000
    frontend_url: str = "http://localhost:5173"

    # Logging
    log_level: str = "INFO"

    @property
    def use_mock_ai(self) -> bool:
        """Use mock AI if explicitly enabled OR if no API key is set."""
        return self.mock_ai or not self.openai_api_key

    @property
    def upload_path(self) -> Path:
        path = Path(self.upload_dir)
        path.mkdir(parents=True, exist_ok=True)
        return path

    @property
    def max_file_size_bytes(self) -> int:
        return self.max_file_size_mb * 1024 * 1024

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
