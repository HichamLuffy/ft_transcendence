from datetime import datetime, date, timezone
from typing import TYPE_CHECKING
from sqlmodel import SQLModel, Field, Relationship

from app.utils.id_generator import generate_id

if TYPE_CHECKING:
    from app.models.trip_member import TripMember
    from app.models.trip_invitation import TripInvitation

class TripBase(SQLModel):
    """
    fields shared between the db table and api read/create schemas.
    """
    name: str = Field(min_lenghth=5, max_length=100)
    start_date: date
    end_date: date
    theme_description: str | None = Field(default=None)

class trips(SQLModel, table=True):
    __tablename__ = "trips"

    id: str = Field(default_factory=generate_id, primary_key=True, max_length=7)
    created_by: str = Field(foreign_key="users.id", max_length=7)
    destination_place_id: str = Field(foreign_key="places.id", max_length=7)
    conversation_id: str | None = Field(default=None, foreign_key="conversations.id", max_length=7)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    # members: list["TripMember"] = Relationship(
    #     back_populates=
    # )
    