"""
backend.app.utils.image_storage
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Validation, normalisation and local-disk storage for user-uploaded images.

Every upload is decoded and re-encoded as WebP, which means:
  * the file is proven to be a real image (never trusting the client's
    Content-Type or file extension),
  * EXIF metadata (GPS position, camera serial...) is stripped, which matters
    on a travel platform,
  * huge photos are downscaled, so storage and bandwidth stay small.

Swapping to S3/MinIO later only means re-implementing save/delete/url.
"""

from app.core.config import UPLOADS_BASE_UL
import io, uuid
from pathlib import Path
from PIL import Image, ImageOps, UnidentifiedImageError

UPLOAD_DIR = Path("/app/uploads")

def url(key: str) -> str:
    return f"{UPLOADS_BASE_UL}/{key}"

def save_image(raw: bytes, folder: str = "trips") -> str:
    try:
        img = Image.open(io.BytesIO(raw))
        img = ImageOps.exif_transpose(img).convert("RGB")
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError):
        raise ValueError("file is not a valid image")

    img.thumbnail((2400, 2400))
    key = f"{folder}/{uuid.uuid4().hex}.webp"
    path = UPLOAD_DIR / key
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, "WEBP", quality=85) 
    return key

def delete_image(key: str) -> None:
    (UPLOAD_DIR / key).unlink(missing_ok=True)