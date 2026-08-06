from datetime import datetime, timezone
from pydantic import EmailStr
from sqlmodel import SQLModel, Field, Relationship
from app.utils.id_generator import generate_id


# ---------------------------------
# 1. Base Models (Shared Fields)
# ---------------------------------

class UserBase(SQLModel):
    email: EmailStr = Field(unique=True, index=True)


class UserProfileBase(SQLModel):
    full_name: str = Field(min_length=2, max_length=100)
    bio: str | None = Field(default=None)
    image_url: str | None = Field(default=None)
    country: str | None = Field(default=None)


# ---------------------------------
# 2. Database Models (Tables)
# ---------------------------------

class User(UserBase, table=True):
    __tablename__ = "users" # type: ignore
    
    id: str = Field(default_factory=generate_id, primary_key=True, max_length=7)
    password_hash: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    profile: "UserProfile" = Relationship(back_populates="user", sa_relationship_kwargs={"cascade": "all, delete-orphan"})
    password_resets: list["PasswordReset"] = Relationship(back_populates="user", sa_relationship_kwargs={"cascade": "all, delete-orphan"})


class UserProfile(UserProfileBase, table=True):
    __tablename__ = "user_profiles" # type: ignore
    
    id: int | None = Field(default=None, primary_key=True)
    user_id: str | None = Field(default=None, foreign_key="users.id", unique=True, max_length=7)
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    user: "User" = Relationship(back_populates="profile")


class PasswordReset(SQLModel, table=True):
    __tablename__ = "password_resets" # type: ignore
    
    id: int | None = Field(default=None, primary_key=True)
    user_id: str | None = Field(default=None, foreign_key="users.id", max_length=7)
    token_hash: str = Field(unique=True, index=True)
    expires_at: datetime
    used_at: datetime | None = Field(default=None)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    user: User = Relationship(back_populates="password_resets")


# ---------------------------------
# 3. API Schemas (Pydantic)
# ---------------------------------

class UserRead(UserBase):
    id: str
    created_at: datetime
    updated_at: datetime


class UserCreate(UserBase):
    password: str = Field(min_length=8)
    full_name: str = Field(min_length=2, max_length=100)


class Token(SQLModel):
    access_token: str
    token_type: str = "Bearer"


class ResetPassword(SQLModel):
    password: str = Field(min_length=8, max_length=72)
    token: str





## START: profile update
class ProfileUpdate(SQLModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=100)
    bio: str | None = Field(default=None)
    country: str | None = Field(default=None)