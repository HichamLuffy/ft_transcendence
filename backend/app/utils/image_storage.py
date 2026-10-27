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

import io
import logging
import uuid
from pathlib import Path

from PIL import Image, ImageOps, UnidentifiedImageError

from app.core.config import UPLOADS_BASE_UL

logger = logging.getLogger(__name__)

# same folder and public base URL the profile images already use
UPLOAD_DIR = Path("/app/uploads").resolve()

ALLOWED_FORMATS = {"JPEG", "PNG", "WEBP"}
MAX_PIXELS = 40_000_000       # rejects decompression bombs before decoding
MAX_DIMENSION = 2400          # longest side after downscaling
WEBP_QUALITY = 85


def process_image(raw: bytes) -> bytes:
    """Validate raw upload bytes and return a clean, downscaled WebP."""
    try:
        with Image.open(io.BytesIO(raw)) as img:
            if img.format not in ALLOWED_FORMATS:
                raise ValueError("only JPEG, PNG or WebP images are allowed")
            # size is read from the header, nothing is decoded yet
            if img.width * img.height > MAX_PIXELS:
                raise ValueError("image dimensions are too large")

            img.load()
            img = ImageOps.exif_transpose(img)  # respect phone orientation
            has_alpha = "A" in img.getbands() or "transparency" in img.info
            img = img.convert("RGBA" if has_alpha else "RGB")
            img.thumbnail((MAX_DIMENSION, MAX_DIMENSION))

            out = io.BytesIO()
            img.save(out, format="WEBP", quality=WEBP_QUALITY, method=4)
            return out.getvalue()
    except (UnidentifiedImageError, Image.DecompressionBombError, OSError):
        raise ValueError("file is not a valid image")


def save(data: bytes, folder: str) -> str:
    """Write bytes under a random, unguessable name and return its storage key."""
    key = f"{folder}/{uuid.uuid4().hex}.webp"
    path = _resolve(key)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
    return key


def delete(key: str) -> None:
    """Best-effort removal. A leftover file is harmless, a failed request is not."""
    try:
        _resolve(key).unlink(missing_ok=True)
    except (OSError, ValueError):
        logger.warning("could not delete stored image %s", key, exc_info=True)


def url(key: str) -> str:
    return f"{UPLOADS_BASE_UL}/{key}"


def _resolve(key: str) -> Path:
    path = (UPLOAD_DIR / key).resolve()
    if UPLOAD_DIR not in path.parents:
        raise ValueError("invalid storage key")
    return path