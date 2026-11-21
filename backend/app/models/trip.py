from datetime import datetime, date, timezone
from datetime import date, time as dt_time
from typing import TYPE_CHECKING, Optional, Annotated
from sqlmodel import SQLModel, Field, Relationship
from app.models.trip_member import TripMemberRead
from app.utils.id_generator import generate_id
from pydantic import field_validator, StringConstraints
from app.models.city import City
from app.models.places import PlacesRead
if TYPE_CHECKING:
    from app.models.trip_member import TripMember
    from app.models.trip_invitation import TripInvitation
    from app.models.trip_activities import TripActivity
    from app.models.trip_image import TripImage
    from app.models.trip_join_request import TripJoinRequest


class TripBase(SQLModel):
    """
    Fields shared between the DB table and API read/create schemas.
    """
    name: str = Field(min_length=2, max_length=64)
    start_date: date
    end_date: date
    theme_description: str | None = Field(default=None)
    is_public: bool = Field(default=False)


class Trip(TripBase, table=True):
    __tablename__ = "trips"  # type: ignore

    id: str = Field(default_factory=generate_id, primary_key=True, max_length=7)
    created_by: str = Field(foreign_key="users.id", max_length=7)
    destination_city_id: str = Field(
        foreign_key="city.id",
        max_length=7,
    )
    conversation_id: str | None = Field(default=None, max_length=7)
    rating_notified_at: datetime | None = Field(default=None)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    city: Optional[City] = Relationship()
    members: list["TripMember"] = Relationship(
        back_populates="trip",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"},
    )
    invitations: list["TripInvitation"] = Relationship(
        back_populates="trip",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"},
    )
    requests: list["TripJoinRequest"] = Relationship(
        back_populates="trip",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"},
    )
    activities: list["TripActivity"] = Relationship(
        back_populates="trip",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"},
    )
    images: list["TripImage"] = Relationship(
        back_populates="trip",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"},
    )
    version: int = Field(default=1)


class TripCityRead(SQLModel):
    id: str
    name: str | None = None
    country: str | None = None
    images: list[str] = []

    @field_validator("images", mode="before")
    @classmethod
    def normalize_images(cls, value):
        # works whether the DB holds plain URLs or {url, small_url} objects
        urls = []
        for item in value or []:
            if isinstance(item, str):
                urls.append(item)
            elif isinstance(item, dict):
                url = item.get("url") or item.get("small_url")
                if url:
                    urls.append(url)
        return urls

# ---------- what ANYONE may see ----------
class TripSummary(TripBase):
    id: str
    destination_city_id: str
    created_at: datetime
    city: TripCityRead


# ---------- members only (adds the chat id and the creator) ----------
class TripRead(TripSummary):
    created_by: str
    conversation_id: str | None


class TripDetail(TripRead):
    members: list[TripMemberRead] = []


# ---------- public views (no conversation_id) ----------
class TripPublicRead(TripSummary):
    member_count: int
    members: list[TripMemberRead] = []

class TripViewRead(SQLModel):
    is_member: bool
    member_trip: TripDetail | None = None
    public_trip: TripPublicRead | None = None


class TripPublicListRead(TripSummary):
    member_count: int
    creator_full_name: str
    creator_image_url: str | None
    member_avatars: list[str | None] = []
    created_by: str

class TripPublicListPage(SQLModel):
    items: list[TripPublicListRead]
    total: int
    page: int
    page_size: int
    total_pages: int

class CityTravelerRead(SQLModel):
    user_id: str
    full_name: str
    image_url: str | None
    trip_id: str
    trip_name: str
    trip_end_date: date


# ---------- input ----------
class TripCreate(TripBase):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=64)]
    theme_description: str | None = Field(default=None, max_length=500)
    destination_city_id: str
    copy_from_trip_id: str | None = Field(default=None, max_length=7)


class TripUpdate(SQLModel):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=64)] | None = None
    start_date: date | None = None
    end_date: date | None = None
    theme_description: str | None = Field(default=None, max_length=500)
    is_public: bool | None = None

class TripSearchParams(SQLModel):
    model_config = {"extra": "forbid"}

    q: str | None = Field(default=None, max_length=100)
    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=10, ge=1, le=50)


class TripConflictRead(SQLModel):
    trip_id: str
    name: str
    start_date: date
    end_date: date


class FriendTravelerRead(SQLModel):
    user_id: str
    full_name: str
    image_url: str | None
    trip_id: str
    trip_name: str
    trip_end_date: date
    city_id: str
    city_name: str | None
    country: str | None
    conversation_id: str | None


class SameDestinationTripsRead(SQLModel):
    ongoing_count: int
    upcoming_count: int
    city_ids: list[str]
    city_names: list[str]
    trips: list[TripPublicListRead]


# ---------- Calendar -----------------

class CalendarTrip(SQLModel):
    id: str
    name: str
    start_date: date
    end_date: date


class CalendarActivity(SQLModel):
    id: str
    trip_id: str
    day_number: int
    time: dt_time | None = None
    title: str
    place_name: str | None = None
    is_done: bool


class CalendarRead(SQLModel):
    trips: list[CalendarTrip]
    activities: list[CalendarActivity]

class BucketlistSaver(SQLModel):
    user_id: str
    full_name: str
    image_url: str | None = None

class TripBucketlistPlace(SQLModel):
    place: PlacesRead
    savers: list[BucketlistSaver]