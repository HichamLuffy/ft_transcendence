from sqlmodel import SQLModel, Field, DateTime, Relationship
from app.utils.id_generator import generate_id
from datetime import datetime, timezone
from app.models.user import User

class PublicApi(SQLModel, table=True):
    __tablename__ = "public_api"

    user_id: str = Field(foreign_key="users.id", primary_key=True, ondelete='CASCADE')

    hash_key: str = Field(unique=True)

    created_at: datetime = Field(default_factory=lambda:datetime.now(timezone.utc), sa_type=DateTime(timezone=True))

    last_used_at: datetime | None = Field(default=None, sa_type=DateTime(timezone=True))

    user: "User" = Relationship()

class PublicApiRead(SQLModel):
    exist: bool | None = Field(default=False)
    last_used_at: datetime | None = Field(default=None)
    key:str | None = Field(default=None) 


