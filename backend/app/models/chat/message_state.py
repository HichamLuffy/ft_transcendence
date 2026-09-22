



from datetime import datetime

from sqlmodel import Field, Relationship, SQLModel

from app.utils.id_generator import generate_id

from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from app.models.chat.message import Message


class MessageState(SQLModel, table=True):
    __tablename__ = "message_state"

    id: str = Field(default_factory=generate_id, primary_key=True, max_length=7)

    user_id: str = Field(foreign_key="users.id", max_length=7)

    message_id: str = Field(foreign_key="messages.id", max_length=7)

    delivered_at: datetime | None = Field(default=None)

    read_at: datetime | None = Field(default=None)

    message: "Message" = Relationship(back_populates="state")

class MessageStateCreate(SQLModel):
    message_id: str 

class MessageStateRead(SQLModel):
    id: str
    user_id: str
    message_id: str
    delivered_at: datetime | None
    read_at: datetime | None 

