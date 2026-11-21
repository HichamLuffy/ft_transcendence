
from datetime import datetime, timezone
from enum import Enum
from sqlmodel import SQLModel, Field
from app.utils.id_generator import generate_id
from typing import TYPE_CHECKING
from sqlmodel import Relationship

if TYPE_CHECKING:
    from app.models.trip import Trip
    from app.models.user import User

class JoinRequestStatus(str, Enum):
    pending = "pending"
    accepted = "accepted"
    declined = "declined"


class TripJoinRequest(SQLModel, table=True):
    __tablename__ = "trip_join_requests"

    id: str = Field(default_factory=generate_id, primary_key=True, max_length=7)
    trip_id: str = Field(foreign_key="trips.id", max_length=7)
    requester_id: str = Field(foreign_key="users.id", max_length=7)
    message: str | None = Field(default=None, max_length=500)
    status: JoinRequestStatus = Field(default=JoinRequestStatus.pending)
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )
    responded_at: datetime | None = Field(default=None)
    responded_by_id: str | None = Field(
        default=None, foreign_key="users.id", max_length=7
    )

    trip: "Trip" = Relationship(back_populates="requests")
    requester: "User" = Relationship(
        sa_relationship_kwargs={"foreign_keys": "[TripJoinRequest.requester_id]"}
    )
    responded_by: "User" = Relationship(
        sa_relationship_kwargs={"foreign_keys": "[TripJoinRequest.responded_by_id]"}
    )


class TripJoinRequestCreate(SQLModel):
    message: str | None = Field(default=None, max_length=500)


class TripJoinRequestRead(SQLModel):
    id: str
    trip_id: str
    trip_name: str
    requester_id: str
    requester_full_name: str
    requester_image_url: str | None
    message: str | None
    status: JoinRequestStatus
    created_at: datetime


class MyJoinRequestRead(SQLModel):
    id: str
    trip_id: str
    trip_name: str
    message: str | None
    status: JoinRequestStatus
    created_at: datetime
