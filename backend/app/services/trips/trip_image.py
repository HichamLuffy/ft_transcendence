"""
backend.app.services.trips.trip_image_service
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Photo uploads for a trip: list, upload and delete.

Rules:
  * viewing: anyone for a public trip, members only for a private trip
  * uploading: every member, whatever their role
  * deleting: the uploader, plus organizers and the creator
"""

from typing import BinaryIO

from sqlalchemy import func
from sqlmodel import Session, select

from app.models.trip import Trip
from app.models.trip_image import TripImage, TripImageList, TripImageRead
from app.models.user import UserProfile
import app.services.trips.trip_service as trip_crud
import app.utils.image_storage as storage
from .trip_notifications import display_name, member_ids, notify_users
from app.models.notifications.notifications_model import NotificationType

MAX_IMAGES_PER_TRIP = 20
MAX_IMAGE_BYTES = 10 * 1024 * 1024
MAX_DESCRIPTION_LENGTH = 300
STORAGE_FOLDER = "trips"


def _to_read(image: TripImage, full_name: str, image_url: str | None) -> TripImageRead:
    return TripImageRead(
        id=image.id,
        trip_id=image.trip_id,
        url=storage.url(image.storage_key),
        description=image.description,
        uploaded_by=image.uploaded_by,
        uploader_full_name=full_name,
        uploader_image_url=image_url,
        created_at=image.created_at,
    )


def _clean_description(value: str | None) -> str | None:
    if value is None:
        return None
    value = value.strip()
    if len(value) > MAX_DESCRIPTION_LENGTH:
        raise ValueError(f"description cannot exceed {MAX_DESCRIPTION_LENGTH} characters")
    return value or None


def list_trip_images(session: Session, trip_id: str, user_id: str) -> TripImageList:
    trip = session.get(Trip, trip_id)
    if trip is None:
        raise ValueError("trip not found")
    if not trip.is_public and not trip_crud.is_user_in_trip(session, trip_id, user_id):
        raise ValueError("you can't view the images of a private trip")

    rows = session.exec(
        select(TripImage, UserProfile.full_name, UserProfile.image_url)
        .join(UserProfile, UserProfile.user_id == TripImage.uploaded_by)
        .where(TripImage.trip_id == trip_id)
        .order_by(TripImage.created_at.desc())
    ).all()

    images = [_to_read(image, full_name, image_url) for image, full_name, image_url in rows]
    return TripImageList(images=images, total=len(images), limit=MAX_IMAGES_PER_TRIP)


def upload_image(
    session: Session,
    trip_id: str,
    user_id: str,
    stream: BinaryIO,
    description: str | None,
) -> TripImageRead:
    # cheap checks first, so non-members never make us decode anything
    trip_crud.require_permission(session, trip_id, user_id, "image:upload")
    description = _clean_description(description)

    # read one byte past the limit: enough to detect "too big" without
    # ever holding more than MAX_IMAGE_BYTES + 1 in memory
    raw = stream.read(MAX_IMAGE_BYTES + 1)
    if not raw:
        raise ValueError("no image provided")
    if len(raw) > MAX_IMAGE_BYTES:
        raise ValueError(f"image is too large (max {MAX_IMAGE_BYTES // (1024 * 1024)} MB)")

    # CPU-heavy work happens before we take any database lock
    processed = storage.process_image(raw)

    # lock the trip row so two simultaneous uploads can't both slip past the limit
    session.exec(select(Trip.id).where(Trip.id == trip_id).with_for_update()).one()
    count = session.exec(
        select(func.count()).select_from(TripImage).where(TripImage.trip_id == trip_id)
    ).one()
    if count >= MAX_IMAGES_PER_TRIP:
        session.rollback()  # releases the lock
        raise ValueError(f"this trip already has {MAX_IMAGES_PER_TRIP} images")

    key = storage.save(processed, STORAGE_FOLDER)
    image = TripImage(
        trip_id=trip_id,
        uploaded_by=user_id,
        storage_key=key,
        description=description,
    )
    try:
        session.add(image)
        session.commit()
    except Exception:
        session.rollback()
        storage.delete(key)  # don't leave an orphan file behind
        raise
    session.refresh(image)

    profile = session.exec(
        select(UserProfile).where(UserProfile.user_id == user_id)
    ).one()
    trip = session.get(Trip, trip_id)
    notify_users(
        session, member_ids(session, trip_id),
        exclude=[user_id],
        title="New photo",
        body=f'{display_name(session, user_id)} added a photo to "{trip.name}"',
        reference_id=trip_id,
    )
    return _to_read(image, profile.full_name, profile.image_url)


def delete_image(session: Session, trip_id: str, image_id: str, user_id: str) -> None:
    # "image:upload" is open to every role, so this is simply a membership check
    membership = trip_crud.require_permission(session, trip_id, user_id, "image:upload")

    image = session.exec(
        select(TripImage).where(TripImage.id == image_id, TripImage.trip_id == trip_id)
    ).first()
    if image is None:
        raise ValueError("image not found")

    is_uploader = image.uploaded_by == user_id
    if not is_uploader and membership.role not in trip_crud.TRIP_PERMISSIONS["image:delete"]:
        raise ValueError("you do not have permission to delete this image")

    key = image.storage_key
    session.delete(image)
    session.commit()
    storage.delete(key)  # after commit: a failed delete can never resurrect the row