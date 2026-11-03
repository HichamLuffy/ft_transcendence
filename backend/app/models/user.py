from datetime import datetime, timezone
from typing import TYPE_CHECKING, Optional
from pydantic import EmailStr
from sqlalchemy import MetaData
from sqlmodel import SQLModel, Field, Relationship, Column, JSON
from enum import Enum



from app.utils.id_generator import generate_id





if TYPE_CHECKING:
    from app.models.trip_member import TripMember
    from app.models.friendship import Friendship
    from app.models.bucketlist import BucketlistPlace, BucketlistCity

class TravelStyle(str, Enum):
  PHOTOGRAPHY = "Photography"
  ADVENTURE = "Adventure"
  CITY_EXPLORATION = "City Exploration"
  CHILL_AND_RELAX = "Chill & Relax"
  HISTORY_AND_HERITAGE = "History & Heritage"
  NATURE_AND_WILDLIFE = "Nature & Wildlife"
  FOOD_AND_CULINARY = "Food & Culinary"
  BEACH_GETAWAYS = "Beach Getaways"
  WELLNESS_AND_RETREAT = "Wellness & Retreat"

class UserBase(SQLModel):
    email: EmailStr = Field(unique=True, index=True)


class User(UserBase, table=True):
    __tablename__ = "users"  # type: ignore

    id: str = Field(default_factory=generate_id, primary_key=True, max_length=7)

    password_hash: Optional[str] = Field(default=None)

    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


    google_id: Optional[str] = Field(default=None, unique=True, index=True)

    
    profile: "UserProfile" = Relationship(
        back_populates="user",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"},
    )
    
    
    password_resets: list["PasswordReset"] = Relationship(
        back_populates="user",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"},
    )

    otp: "OTP"  = Relationship(back_populates="user", sa_relationship_kwargs={"cascade": "all, delete-orphan"})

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

    bucket_places: list["BucketlistPlace"] = Relationship(
        back_populates="user",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"},
    )
    
    bucket_cities: list["BucketlistCity"] = Relationship(
        back_populates="user",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"},
    )


class UserProfileBase(SQLModel):
    full_name: str = Field(min_length=2, max_length=32)
    bio: str | None = Field(default=None, max_length=120)
    image_url: str | None = Field(default=None)
    country: str | None = Field(default=None)
    travel_style: list[TravelStyle] | None = Field(default=None, sa_column=Column(JSON), max_length=3)
    last_seen: datetime | None = Field(default=None)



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
    is_google_user: bool
    need_otp: bool = False
    otp_enabled: bool = False
    

class ProfileUpdate(SQLModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=32)
    bio: str | None = Field(default=None, max_length=120)
    country: str | None = Field(default=None, max_length=32)
    travel_style: list[TravelStyle] | None = Field(default=None, max_length=3)


"""
The actual data that will be sent when requestiong user profile
add actual user's id
"""


class UserProfileMetaData(SQLModel):
    total_friends: int
    total_trips: int
    total_places: int

class ProfileOut(SQLModel):
    id: str
    profile: UserProfileBase | None
    friendship: Optional["Friendship"] = None
    meta: Optional[UserProfileMetaData] = None



class PasswordReset(SQLModel, table=True):
    __tablename__ = "password_resets"  # type: ignore

    id: int | None = Field(default=None, primary_key=True)
    user_id: str | None = Field(default=None, foreign_key="users.id", nullable=False,  max_length=7)
    token_hash: str = Field(unique=True, index=True)
    expires_at: datetime
    used_at: datetime | None = Field(default=None)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    user: "User" = Relationship(back_populates="password_resets")

class OTP(SQLModel, table=True):
    __tablename__ = "user_otps" # type: ignore

    id: int | None = Field(default=None, primary_key=True)
    user_id: str | None = Field(default=None, foreign_key="users.id", nullable=False, unique=True, max_length=7)
    otp: str = Field(index=True)
    expires_at: datetime
    used_at: datetime | None = Field(default=None)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    user: "User" = Relationship(back_populates="otp")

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
    full_name: str = Field(min_length=2, max_length=32)


class Token(SQLModel):
    access_token: str
    token_type: str = "Bearer"
    need_otp: bool = False


class ResetPassword(SQLModel):
    password: str = Field(min_length=6, max_length=72)
    token: str





from app.models.friendship import Friendship

ProfileOut.model_rebuild()