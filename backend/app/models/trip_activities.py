
from datetime import datetime, time, timezone
from enum import Enum
from datetime import time as dt_time
from typing import TYPE_CHECKING, Annotated
from sqlmodel import SQLModel, Field, Relationship
from sqlalchemy import Column, JSON, text
from pydantic import StringConstraints
from typing import Optional
from app.utils.id_generator import generate_id
 
if TYPE_CHECKING:
    from app.models.trip import Trip
    from app.models.user import User
    from app.models.places import Places

class ActivityCategory(str, Enum):
    food = "food"
    sightseeing = "sightseeing"
    transport = "transport"
    lodging = "lodging"
    entertainment = "entertainment"
    outdoor = "outdoor"
    shopping = "shopping"
    nightlife = "nightlife"
    other = "other"


ActivityTitle = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=32)]
ActivityTag = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=30)]

class TripActivityBase(SQLModel):
    day_number: int
    time: time
    title: str
    description: str | None = Field(default=None)
    category: str = Field(default=ActivityCategory.other.value)
    tags: list[str] = Field(default_factory=list, sa_column=Column(JSON))
    place_id: str | None = Field(default=None, foreign_key="places.id", max_length=7)
    place_name: str | None = Field(default=None, max_length=200)
    is_done: bool = Field(default=False, sa_column_kwargs={"server_default": text("false")})

class TripActivity(TripActivityBase, table=True):
    __tablename__ = "trip_activities"

    id: str = Field(default_factory=generate_id, primary_key=True, max_length=7)
    trip_id: str = Field(foreign_key="trips.id", max_length=7)
    suggested_by_id: str = Field(foreign_key="users.id", max_length=7)

    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    trip: "Trip" = Relationship(back_populates="activities")
    suggested_by: "User" = Relationship()
    place: Optional["Places"] = Relationship()

class TripActivityCreate(SQLModel):
    day_number: int = Field(ge=1)
    time: time
    title: ActivityTitle
    description: str | None = Field(default=None, max_length=1000)
    category: ActivityCategory = Field(default=ActivityCategory.other)
    tags: list[ActivityTag] = Field(default_factory=list, max_length=10)
    place_id: str | None = Field(default=None, max_length=7)
    place_name: str | None = Field(default=None, max_length=200)

class TripActivityRead(SQLModel):
    id: str
    trip_id: str
    day_number: int
    time: time
    title: str
    description: str | None
    category: str
    tags: list[str]
    place_id: str | None
    place_name: str | None
    created_at : datetime
    suggested_by_id: str
    suggested_by_full_name: str
    suggested_by_image_url: str | None
    is_done: bool = False

class TripActivityUpdate(SQLModel):
    day_number: Optional[int] = Field(default=None, ge=1)
    time: Optional[dt_time] = None
    title: Optional[ActivityTitle] = None
    description: Optional[str] = Field(default=None, max_length=1000)
    category: Optional[ActivityCategory] = None
    tags: Optional[list[ActivityTag]] = Field(default=None, max_length=10)
    place_name: Optional[str] = Field(default=None, max_length=200)

class ActivityDoneUpdate(SQLModel):
    is_done: bool