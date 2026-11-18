
from datetime import datetime, timezone
from enum import Enum
from typing import TYPE_CHECKING

from sqlmodel import Field, Relationship, SQLModel

from app.utils.id_generator import generate_id


if TYPE_CHECKING:
    from app.models.chat.message import Message
    from app.models.chat.conversation_member import ConversationMember

class ConversationType(str, Enum):
    pair = "pair"
    group = "group"


class Conversation(SQLModel, table=True):
    __tablename__ = "conversations"

    id: str = Field(default_factory=generate_id, primary_key=True, max_length=7)

    name: str | None = Field(default=None, max_length=64)

    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    type: ConversationType = Field(default=ConversationType.pair)

    messages: list["Message"] = Relationship(back_populates="conversation")

    members: list["ConversationMember"] = Relationship(back_populates="conversation")



class ConversationPairCreate(SQLModel):
    receiver: str
    init_msg: str


class ConversationRead(SQLModel):
    id: str
    name: str | None
    created_at: datetime
    updated_at: datetime
    type: ConversationType

class t_messageMember(SQLModel):
    id: str
    full_name:str
    img:str | None

class t_conversation(SQLModel):
    id:str
    name:str | None
    type: ConversationType
    image:str | None
    updated_at: datetime
    lastMessage:str | None
    unreadCount:int | None = 0
    target_id: str | None
    members: list[t_messageMember]

class ConversationShare(SQLModel):
    id:str | None = ''
    title:str | None = ''
    img:str | None = ''

class UnreadConversations(SQLModel):
    id: str
    unreadMessages: int