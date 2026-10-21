


from datetime import datetime, timezone

from sqlmodel import Field, SQLModel

from app.utils.id_generator import generate_id

from sqlmodel import Relationship
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from app.models.chat.conversation import Conversation


class ConversationMember(SQLModel, table=True):
    __tablename__ = "conversation_members"

    id: str = Field(default_factory=generate_id, primary_key=True, max_length=7)

    conversation_id: str = Field(foreign_key="conversations.id", max_length=7)

    user_id: str = Field(foreign_key="users.id", max_length=7)

    joined_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    last_message : str | None = Field(foreign_key="messages.id", max_length=7, default=None)

    last_read_at : datetime | None = Field(default=datetime.min)

    is_blocked : bool | None = Field(default=False)

    conversation: "Conversation" = Relationship(back_populates="members")



class ConversationMemberCreate(SQLModel):
    user_id: str = Field(min_length=1, max_length=7)
    conversation_id: str = Field(min_length=1, max_length=7)

class ConversationMemberRead(SQLModel):
    id: str
    conversation_id: str
    user_id: str
    joined_at: datetime
    last_read: str | None
