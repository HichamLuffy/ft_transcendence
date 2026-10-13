from enum import Enum

from datetime import datetime
from sqlmodel import SQLModel, Field, Relationship
from sqlalchemy import Column, func, DateTime, UniqueConstraint, CheckConstraint
from typing import TYPE_CHECKING

from app.models.shared import TimeStamped

if TYPE_CHECKING:
    from user import User



class   FriendshipStatus(str, Enum):
    PENDING = "pending"
    ACCEPTED = "accepted"


class Friendship(TimeStamped, table=True):
    __tablename__ = "friendships" # type: ignore
    __table_args__ = (
        UniqueConstraint("requester_id", "addresse_id", name="uq_friendship_pair"),
        CheckConstraint("requester_id != addresse_id", name="ck_no_self_friend")
    )
    
    id: int | None = Field(default=None, primary_key=True)

    requester_id: str = Field(foreign_key="users.id", index=True, max_length=7)

    addresse_id: str = Field(foreign_key="users.id", index=True, max_length=7)

    status: FriendshipStatus = Field(default=FriendshipStatus.PENDING)

    conversation_id: str | None = Field(default=None)

    requester: "User" = Relationship(
        back_populates="sent_requests",
        sa_relationship_kwargs={"foreign_keys": "[Friendship.requester_id]"}
    )

    addresse: "User" = Relationship(
        back_populates="recv_requests",
        sa_relationship_kwargs={"foreign_keys": "[Friendship.addresse_id]"}
    )

#i will add memebr sicne if i have time
class FriendshipItem(SQLModel):
    friend_id: str | None
    id: int | None
    image_url: str | None
    full_name: str | None
