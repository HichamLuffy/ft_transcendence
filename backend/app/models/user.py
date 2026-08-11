from datetime import datetime, timezone
from typing import TYPE_CHECKING
from pydantic import EmailStr
from sqlmodel import SQLModel, Field, Relationship

from app.utils.id_generator import generate_id

if TYPE_CHECKING:
    from app.models.user_profile import UserProfile
    from app.models.password_reset import PasswordReset
    from app.models.trip_member import TripMember


class UserBase(SQLModel):
    email: EmailStr = Field(unique=True, index=True)


class User(UserBase, table=True):
    __tablename__ = "users"  # type: ignore

    id: str = Field(default_factory=generate_id, primary_key=True, max_length=7)
    password_hash: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    profile: "UserProfile" = Relationship(
        back_populates="user",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"},
    )
    password_resets: list["PasswordReset"] = Relationship(
        back_populates="user",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"},
    )

    trip_memberships: list["TripMember"] = Relationship(
        back_populates="user",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"},
    )


class UserRead(UserBase):
    id: str
    created_at: datetime
    updated_at: datetime


class UserCreate(UserBase):
    password: str = Field(min_length=6)
    full_name: str = Field(min_length=2, max_length=100)


class Token(SQLModel):
    access_token: str
    token_type: str = "Bearer"


class ResetPassword(SQLModel):
    password: str = Field(min_length=8, max_length=72)
    token: str