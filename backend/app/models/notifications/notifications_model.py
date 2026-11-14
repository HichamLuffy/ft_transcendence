from typing import Annotated
from sqlalchemy import Column, Enum as SQLEnum
from enum import Enum
from pydantic import BaseModel 
from sqlmodel import SQLModel, Field, Relationship
from typing import Optional
from app.utils.id_generator import generate_id
from datetime import datetime, timezone

class NotificationType(Enum):
    FRIEND = "FRIEND"
    TRIP = "TRIP"
    TRIP_INVITATIONS = "TRIP_INVITATIONS"
    TRIP_JOIN_REQUEST = "TRIP_JOIN_REQUEST"
    TRIP_JOINED = "TRIP_JOINED"
    TRIP_LEFT = "TRIP_LEFT"
    TRIP_MEMBER_JOINED = "TRIP_MEMBER_JOINED"
    TRIP_MEMBER_LEFT = "TRIP_MEMBER_LEFT"
    CITY_RATE = "CITY_RATE"
    SYSTEM = "SYSTEM"

class NotificationStatus(Enum):
    PENDING = "PENDING"
    ACCEPTED = "ACCEPTED"
    DECLINED = "DECLINED"
    REVOKED = "REVOKED"
    EXPIRED = "EXPIRED"
    READ = "READ"
    UNREAD = "UNREAD"


class NotificationBase(SQLModel):
    title: str = Field()
    body: str = Field()
    type_enum: NotificationType = Field(default=NotificationType.SYSTEM)
    reference_id: str | None = Field(default=None)


class Notification(NotificationBase, table=True):
    __tablename__ = 'notifications' # type: ignore
    
    user_id: str = Field(index=True, foreign_key="users.id")
    id: str | None = Field(default_factory=generate_id, primary_key=True, index=True)
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )
    updated_at: datetime | None = Field(default=None)

    is_read: bool = Field(default=False)
    is_seen: bool = Field(default=False)
    
    # recipient: Optional["User"] = Relationship(
    #     back_populates="notifications_received", 
    #     sa_relationship_kwargs={"foreign_keys": "Notification.user_id"}
    # )
    # sender: Optional["User"] = Relationship(
    #     back_populates="notifications_sent", 
    #     sa_relationship_kwargs={"foreign_keys": "Notification.sender_id"}
    # )

    def __repr__(self):
        return f"<Notification(Id={self.id}, Title={self.title}, Body={self.body}, User_id={self.user_id}, IsRead={self.is_read}, IsSeen={self.is_seen}, CreateAt={self.create_at} )>"



   

class UpdateNotification(SQLModel):
    
    is_read :bool | None = None
    is_seen :bool | None = None
    update_at :str | None = None


class NotificationResponse(NotificationBase):
    id: str
    user_id: str
    created_at: datetime
    updated_at: datetime | None
    is_read: bool
    is_seen: bool