from datetime import datetime, timezone
from typing import TYPE_CHECKING, Optional
from pydantic import EmailStr
from sqlmodel import SQLModel, Field, Relationship

from app.utils.id_generator import generate_id


if TYPE_CHECKING:
    from app.models.trip_member import TripMember
    from app.models.friendship import Friendship


class UserBase(SQLModel):
    """
        User's main email, it will be unique per user
    """
    email: EmailStr = Field(unique=True, index=True)


class User(UserBase, table=True):
    __tablename__ = "users"  # type: ignore

    """
        actual user_id that will be used in clinet side routing, 
        we chose 7 chars that satesfy the expression "^[a-zA-Z0-9]{7}$"
    """
    id: str = Field(default_factory=generate_id, primary_key=True, max_length=7)
    """
        The hashed version of the password
    """
    password_hash: str

    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


    """
        1 to 1, relationship to a profile table with biderectional syncing
        rule: profile belong to a user, if user is gone; we delete the profile
    """
    profile: "UserProfile" = Relationship(
        back_populates="user",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"},
    )
    """
        1 to many relationship, each user can have multiple passwordResets,
          deleting profile will result clearing all records that have the user id
    """
    password_resets: list["PasswordReset"] = Relationship(
        back_populates="user",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"},
    )

    settings: "UserSettings" = Relationship(
        back_populates="user",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"}
    )

    sent_requests: list["Friendship"] = Relationship(
        back_populates="requester",
        sa_relationship_kwargs={
            "foreign_keys": "[Friendship.requester_id]",
            "cascade": "all, delete-orphan"
        }
    )
    recv_requests: list["Friendship"] = Relationship(
        back_populates="addresse",
        sa_relationship_kwargs={
            "foreign_keys": "[Friendship.addresse_id]",
            "cascade": "all, delete-orphan"
        }
    )


    
    trip_memberships: list["TripMember"] = Relationship(
        back_populates="user",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"},
    )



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



class SelfPofileRead(UserProfileBase):
    user_id: str | None = None
    updated_at: datetime
    email: str
    

class ProfileUpdate(SQLModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=100)
    bio: str | None = Field(default=None)
    country: str | None = Field(default=None)


"""
The actual data that will be sent when requestiong user profile
add actual user's id
"""

class ProfileOut(SQLModel):
    id: str
    profile: UserProfileBase | None
    friendship: Optional["Friendship"] = None



class PasswordReset(SQLModel, table=True):
    __tablename__ = "password_resets"  # type: ignore

    id: int | None = Field(default=None, primary_key=True)
    user_id: str | None = Field(default=None, foreign_key="users.id", nullable=False,  max_length=7)
    token_hash: str = Field(unique=True, index=True)
    expires_at: datetime
    used_at: datetime | None = Field(default=None)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    user: "User" = Relationship(back_populates="password_resets")



class UserSettings(SQLModel, table=True):
    __tablename__ = "settings" # type: ignore

    user_id: str | None = Field(default=None, primary_key=True, foreign_key="users.id", max_length=7)

    active_account: bool = Field(default=True)

    active_otp: bool = Field(default=False)

    email_verified: bool = Field(default=False)

    user: "User" = Relationship(back_populates="settings")

    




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
    password: str = Field(min_length=6, max_length=72)
    token: str


from app.models.friendship import Friendship

ProfileOut.model_rebuild()