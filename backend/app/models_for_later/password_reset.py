from __future__ import annotations

from sqlmodel import SQLModel, Field, Relationship

class PasswordReset(SQLModel, table=True):
    __tablename__ = "password_resets"

    user_id: str = Field(foreign_key="users.id")

    user: "User" = Relationship(
        back_populates="password_resets"
    )