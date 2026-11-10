
from datetime import datetime, timezone
from enum import Enum
from typing import TYPE_CHECKING
from sqlmodel import SQLModel, Field, Relationship
from sqlalchemy import Index
import sqlalchemy as sa


if TYPE_CHECKING:
    from app.models.trip import Trip
    from app.models.user import User

class TripRole(str, Enum):
    creator = "creator"
    organizer = "organizer"
    member = "member"

class TripMember(SQLModel, table=True):
    __tablename__ = "trip_members"
    __table_args__ = (
        Index(
            "uq_one_creator_per_trip",
            "trip_id",
            unique=True,
            postgresql_where=sa.text("role = 'creator'"),
        ),
    )

    trip_id: str = Field(foreign_key="trips.id", primary_key=True, max_length=7)
    user_id: str = Field(foreign_key="users.id", primary_key=True, max_length=7)
    role: TripRole = Field(default=TripRole.member)
    joined_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    trip: "Trip" = Relationship(back_populates="members")
    user: "User" = Relationship(back_populates="trip_memberships")

class TripMemberRead(SQLModel):
    user_id: str
    role: TripRole
    joined_at: datetime
    full_name: str
    image_url: str | None
    last_seen: datetime | None = None

class TripRoleUpdate(SQLModel):
    role: TripRole