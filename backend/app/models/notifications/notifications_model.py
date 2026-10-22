from typing import Annotated
from sqlalchemy import Column, Enum as SQLEnum
from enum import Enum
from pydantic import BaseModel 
from sqlmodel import SQLModel, Field, Relationship
from typing import Optional
from app.utils.id_generator import generate_id
from datetime import datetime, timezone

class NotificationType(Enum):
    FRIEND = 'FRIEND' 
    LIKE = 'LIKE'
    NEW_FOLLOWER = 'NEW_FOLLOWER'
    TRIP = 'TRIP'
    TRIP_INVITATIONS = 'TRIP_INVITATIONS'
    
    SYSTEM = 'SYSTEM'



class Notification(SQLModel, table=True):
    __tablename__ = 'notifications'
    
    id: str | None = Field(default_factory=generate_id, primary_key=True, index=True)
    title: str = Field(index=True)
    body: str = Field(index=True)
    
    user_id: str = Field(index=True, foreign_key="users.id")
    is_read: bool = Field(default=False)
    is_seen: bool = Field(default=False)
    type_enum: NotificationType = Field()
    
    reference_id: str = Field()
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )
    updated_at: datetime | None = Field(default=None)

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
