from datetime import datetime, date, timezone
from typing import TYPE_CHECKING
from sqlmodel import SQLModel, Field, Relationship
from app.models.trip_member import TripMemberRead
from app.utils.id_generator import generate_id
from app.models.city import CityRead
from pydantic import field_validator

if TYPE_CHECKING:
    from app.models.trip_member import TripMember
    from app.models.trip_invitation import TripInvitation
    from app.models.trip_activities import TripActivity


class TripBase(SQLModel):
    """
    Fields shared between the DB table and API read/create schemas.
    """
    name: str = Field(min_length=2, max_length=100)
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
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    members: list["TripMember"] = Relationship(
        back_populates="trip",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"},
    )
    invitations: list["TripInvitation"] = Relationship(
        back_populates="trip",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"},
    )
    activities: list["TripActivity"] = Relationship(
        back_populates="trip",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"},
    )
    version: int = Field(default=1)


class TripRead(TripBase):
    id: str
    created_by: str
    destination_city_id: str
    conversation_id: str | None
    created_at: datetime

class TripCityRead(SQLModel):
    id: str
    name: str | None = None
    country: str | None = None
    category: str | None = None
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

class TripDetail(TripRead):
    members: list[TripMemberRead] = []
    city: TripCityRead

class TripCreate(TripBase):
    destination_city_id: str

class TripUpdate(SQLModel):
    name: str | None = Field(default=None, min_length=2, max_length=100)
    start_date: date | None = None
    end_date: date | None = None
    theme_description: str | None = Field(default=None)
    is_public: bool | None = None

class TripPublicRead(SQLModel):
    id: str
    name: str
    start_date: date
    end_date: date
    theme_description: str | None
    destination_city_id: str
    city: TripCityRead
    created_at: datetime
    member_count: int
    members: list[TripMemberRead] = []


class TripPublicListRead(SQLModel):
    id: str
    name: str
    start_date: date
    end_date: date
    theme_description: str | None
    destination_city_id: str
    created_at: datetime
    member_count: int
    creator_full_name: str
    creator_image_url: str | None
    member_avatars: list[str | None] = []

