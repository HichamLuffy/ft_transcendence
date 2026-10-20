from app.utils.id_generator import generate_id
from sqlmodel import SQLModel, Field
from datetime import datetime, timezone
from typing import Optional
from app.routers.users import ProfileOut

class reviews(SQLModel, table=True):
    __tablename__ = "reviews"
    id: str = Field(default_factory=generate_id, primary_key=True)
    rating: int = Field(ge=1, le=5)
    comment: Optional[str] = None
    user_id: str = Field(foreign_key="users.id")
    place_id: str | None = Field(default=None, foreign_key="places.id", index=True)
    city_id: str | None = Field(default=None, foreign_key="city.id", index=True)
    created_at: datetime = Field(default_factory=lambda : datetime.now(timezone.utc))

class reviewWrite(SQLModel):
    place_id: str
    rating: int = Field(ge=1, le=5)
    comment: Optional[str] = None

class reviewsRead(SQLModel):
    user_id: ProfileOut
    rating: int = Field(ge=1, le=5)
    comment: Optional[str] = None
    created_at: datetime