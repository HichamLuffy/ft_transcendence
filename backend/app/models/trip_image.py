from datetime import datetime, timezone
from typing import TYPE_CHECKING, Optional
from sqlmodel import SQLModel, Field, Relationship
from app.utils.id_generator import generate_id

if TYPE_CHECKING:
    from app.models.trip import Trip


class TripImageBase(SQLModel):
    """
    Fields shared between the DB table and API read schemas.
    """
    description: str | None = Field(default=None, max_length=300)


class TripImage(TripImageBase, table=True):
    __tablename__ = "trip_images"  # type: ignore

    id: str = Field(default_factory=generate_id, primary_key=True, max_length=7)
    trip_id: str = Field(foreign_key="trips.id", max_length=7, index=True)
    uploaded_by: str = Field(foreign_key="users.id", max_length=7)
    storage_key: str = Field(max_length=100)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    trip: Optional["Trip"] = Relationship(back_populates="images")


# ---------- what anyone who can see the trip gets ----------
class TripImageRead(TripImageBase):
    id: str
    trip_id: str
    url: str
    uploaded_by: str
    uploader_full_name: str
    uploader_image_url: str | None
    created_at: datetime


class TripImageList(SQLModel):
    images: list[TripImageRead]
    total: int
    limit: int  # max images allowed per trip, so the UI can show "7 / 20"