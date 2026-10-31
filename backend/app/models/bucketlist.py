from datetime import datetime, timezone
from typing import TYPE_CHECKING
from sqlmodel import SQLModel, Field, Relationship
from sqlalchemy import DateTime

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.places import Places
    from app.models.city import City

class BucketlistPlace(SQLModel, table=True):
    __tablename__ = "bucketlist_places"

    user_id: str = Field(foreign_key="users.id", primary_key=True, ondelete="CASCADE")
    place_id: str = Field(foreign_key="places.id", primary_key=True, ondelete="CASCADE")
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc), sa_type=DateTime(timezone=True))

    user: "User" = Relationship(back_populates="bucket_places")
    place: "Places" = Relationship()


class BucketlistCity(SQLModel, table=True):
    __tablename__ = "bucketlist_cities"

    user_id: str = Field(foreign_key="users.id", primary_key=True, ondelete="CASCADE")
    city_id: str = Field(foreign_key="city.id", primary_key=True, ondelete="CASCADE")
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc), sa_type=DateTime(timezone=True))

    user: "User" = Relationship(back_populates="bucket_cities")
    city: "City" = Relationship()

class BucketlistRead(SQLModel):
    place_id: str | None = None
    city_id: str | None = None
    created_at: datetime

class BucketlistIds(SQLModel):
    place_ids: list[str]
    city_ids: list[str]