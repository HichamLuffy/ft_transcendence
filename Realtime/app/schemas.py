
from datetime import datetime, timezone
from typing import Literal
from pydantic import BaseModel, Field


class ChatMessageEvent(BaseModel):
    type: Literal["chat.message"] = "chat.message"
    conversation_id: str
    content: str = Field(min_length=1, max_length=5000)
    user_id:str


class NotificationRequest(BaseModel):
    receiver_id: str
    title: str = Field(min_length=1, max_length=200)
    body: str = Field(min_length=1, max_length=2000)


class ChatMessage(BaseModel): 
    sender_id: str = None 
    conversation_id: str
    content: str
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )


class Notification(BaseModel):
    id: str
    receiver_id: str
    title: str
    body: str
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )
    is_read: bool = False
    is_seen: bool = False

class MessageEvent(BaseModel):
    type: str
    conversation_id: str
    content: str = Field(min_length=1, max_length=5000)
    receiver_id: str
    is_read: bool = False
    is_seen: bool = False