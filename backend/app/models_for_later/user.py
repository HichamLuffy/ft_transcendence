from __future__ import annotations

from sqlmodel import SQLModel, Field, Relationship

class User(SQLModel, table=True):
    __tablename__ = "users"

    id: str = Field(primary_key=True)

    profile: "UserProfile" = Relationship(
        back_populates="user"
    )

    password_resets: list["PasswordReset"] = Relationship(
        back_populates="user"
    )