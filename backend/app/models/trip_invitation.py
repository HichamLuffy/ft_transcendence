
from datetime import datetime, timezone
from enum import Enum
from typing import TYPE_CHECKING
from sqlmodel import SQLModel, Field, Relationship
 
from app.utils.id_generator import generate_id
 
if TYPE_CHECKING:
    from app.models.trip import Trip
    from app.models.user import User
    from app.models.places import Places

class InvitationStatus(str, Enum):
    pending = "pending"
    accepted = "accepted"
    declined = "declined"

class TripInvitation(SQLModel, table=True):
    __tablename__ = "trip_invitations"

    id: str = Field(default_factory=generate_id, primary_key=True, max_length=7)
    trip_id: str = Field(foreign_key="trips.id", max_length=7)

    inviter_id: str = Field(foreign_key="users.id", max_length=7)
    invitee_id: str = Field(foreign_key="users.id", max_length=7)

    message: str | None = Field(default=None)
    status: InvitationStatus = Field(default=InvitationStatus.pending)

    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    responded_at: datetime | None = Field(default=None)
    trip: "Trip" = Relationship(back_populates="invitations")

    inviter: "User" = Relationship(
        sa_relationship_kwargs={
            "foreign_keys": "[TripInvitation.inviter_id]",
        },
    )
    invitee: "User" = Relationship(
        sa_relationship_kwargs={
            "foreign_keys": "[TripInvitation.invitee_id]",
        },
    )

class TripInvitationCreate(SQLModel):
    invitee_id: str = Field(min_length=1, max_length=7)
    message: str | None = Field(default=None, max_length=500)

class TripInvitationRead(SQLModel):
    id: str
    trip_id: str
    inviter_id: str
    invitee_id: str
    message: str | None
    status: InvitationStatus
    created_at: datetime
    responded_at: datetime | None
    invitee_full_name: str
    invitee_image_url: str | None

class MyInvitationRead(SQLModel):
    id: str
    trip_id: str
    trip_name: str
    inviter_id: str
    inviter_full_name: str
    inviter_image_url: str | None
    message: str | None
    status: InvitationStatus

class SentInvitationRead(SQLModel):
    id: str
    trip_id: str
    trip_name: str
    invitee_id: str
    invitee_full_name: str
    invitee_image_url: str | None
    status: InvitationStatus
    created_at: datetime
    responded_at: datetime | None