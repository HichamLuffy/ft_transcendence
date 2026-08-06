from datetime import datetime, timezone
from typing import TYPE_CHECKING
from sqlmodel import SQLModel, Field, Relationship

if TYPE_CHECKING:
    from app.models.user import User


class UserProfileBase(SQLModel):
    full_name: str = Field(min_length=2, max_length=100)
    bio: str | None = Field(default=None)
    image_url: str | None = Field(default=None)
    country: str | None = Field(default=None)


class UserProfile(UserProfileBase, table=True):
    __tablename__ = "user_profiles"  # type: ignore

    id: int | None = Field(default=None, primary_key=True)
    user_id: str | None = Field(default=None, foreign_key="users.id", unique=True, max_length=7)
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    user: "User" = Relationship(back_populates="profile")


class ProfileUpdate(SQLModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=100)
    bio: str | None = Field(default=None)
    country: str | None = Field(default=None)