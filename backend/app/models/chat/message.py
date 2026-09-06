



from datetime import datetime, timezone
from typing import TYPE_CHECKING

from sqlmodel import Field, Relationship, SQLModel

from app.models.chat.message_state import MessageState
from app.utils.id_generator import generate_id

if TYPE_CHECKING:
    from app.models.chat.conversation import Conversation
    from app.models.chat.message_state import MessageState


class Message(SQLModel, table=True):
    __tablename__ = "messages"

    id: str = Field(default_factory=generate_id, primary_key=True, max_length=7)

    conversation_id: str = Field(foreign_key="conversations.id", max_length=7)

    sender_id: str = Field(foreign_key="users.id", max_length=7)

    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    content: str = Field(max_length=1024)

    conversation: "Conversation" = Relationship(back_populates="messages")
    state : list["MessageState"] = Relationship(back_populates="message")


class MessageCreate(SQLModel):
    conversation_id: str = Field(min_length=1, max_length=7)
    sender_id: str = Field(min_length=1, max_length=7)
    content: str = Field(min_length=1, max_length=1024)

class MessageRead(SQLModel):
    id: str
    conversation_id: str
    sender_id: str
    created_at: datetime
    content: str