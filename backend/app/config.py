from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    app_name: str = "Smart Document Verification & Intelligence System"
    app_version: str = "1.0.0"
    debug: bool = True

    # Database
    database_url: str = "sqlite:///./smart_docverify.db"

    # JWT
    secret_key: str = "super-secret-jwt-key-change-in-production-2024"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24  # 24 hours

    # File upload
    upload_dir: str = "uploads"
    max_file_size_mb: int = 10
    allowed_image_types: list = ["image/jpeg", "image/png", "image/tiff", "image/bmp"]
    allowed_doc_types: list = ["application/pdf", "image/jpeg", "image/png"]

    # OCR
    tesseract_cmd: str = "/usr/bin/tesseract"

    # Decision Engine thresholds
    image_confidence_threshold: float = 0.65
    nlp_confidence_threshold: float = 0.60
    combined_threshold: float = 0.62

    class Config:
        env_file = ".env"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
