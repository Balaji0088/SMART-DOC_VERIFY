import os
import uuid
import aiofiles
import logging
from pathlib import Path
from typing import Tuple
from fastapi import UploadFile, HTTPException
from app.config import get_settings

settings = get_settings()
logger = logging.getLogger(__name__)


async def save_upload_file(upload_file: UploadFile, subfolder: str = "") -> Tuple[str, str, int]:
    """
    Save an uploaded file to disk.
    Returns: (saved_filename, file_path, file_size_bytes)
    """
    upload_dir = Path(settings.upload_dir) / subfolder
    upload_dir.mkdir(parents=True, exist_ok=True)

    ext = Path(upload_file.filename).suffix.lower()
    unique_name = f"{uuid.uuid4().hex}{ext}"
    file_path = upload_dir / unique_name

    content = await upload_file.read()
    file_size = len(content)

    # Check size limit
    max_bytes = settings.max_file_size_mb * 1024 * 1024
    if file_size > max_bytes:
        raise HTTPException(
            status_code=413,
            detail=f"File too large. Max size: {settings.max_file_size_mb}MB"
        )

    async with aiofiles.open(file_path, "wb") as f:
        await f.write(content)

    return unique_name, str(file_path), file_size


async def read_file_bytes(file_path: str) -> bytes:
    async with aiofiles.open(file_path, "rb") as f:
        return await f.read()


def validate_image_content_type(content_type: str) -> bool:
    return content_type in settings.allowed_image_types


def validate_doc_content_type(content_type: str) -> bool:
    return content_type in settings.allowed_doc_types
