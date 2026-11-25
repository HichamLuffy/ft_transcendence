from enum import Enum, StrEnum
from datetime import datetime, timezone

from sqlmodel import SQLModel, Field

from app.utils.id_generator import generate_id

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


class ChannelType(StrEnum):
    CHAT = "chat_message"
    NOTIFICATION = "notifications" 



class NotificationBase(SQLModel):
    title: str = Field()
    body: str = Field()
    type_enum: NotificationType = Field(default=NotificationType.SYSTEM)
    reference_id: str | None = Field(default=None)




class Notification(NotificationBase, table=True):
    __tablename__ = 'notifications'
    
    user_id: str = Field(index=True, foreign_key="users.id")
    id: str | None = Field(default_factory=generate_id, primary_key=True, index=True)
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )
    updated_at: datetime | None = Field(default=None)


class NotificationResponse(NotificationBase):
    id: str
    user_id: str
    created_at: datetime
    updated_at: datetime | None



class NotificationsPaginated(SQLModel):
    notifications: list[Notification]
    total: int