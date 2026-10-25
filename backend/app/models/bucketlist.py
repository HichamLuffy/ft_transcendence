from sqlmodel import SQLModel, Field
from sqlalchemy import CheckConstraint, UniqueConstraint, DateTime
from app.utils.id_generator import generate_id
from datetime import datetime, timezone
from pydantic import model_validator

class bucketlist(SQLModel, table=True):
    __tablename__="bucketlist"
    __table_args__ = ( CheckConstraint("num_nonnulls(place_id, city_id) = 1"), UniqueConstraint("user_id", "place_id"), UniqueConstraint("user_id", "city_id"))
    id: str = Field(default_factory=generate_id, primary_key=True)
    user_id: str = Field(foreign_key="users.id", ondelete="CASCADE")
    place_id: str | None = Field(default=None, foreign_key="places.id", ondelete="CASCADE")
    city_id: str | None = Field(default=None, foreign_key="city.id", ondelete="CASCADE")
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc), sa_type=DateTime(timezone=True))


class bl_read(SQLModel):
    place_id: str | None = None
    city_id: str | None = None
    created_at: datetime

class bl_write(SQLModel):
    place_id: str | None = None
    city_id: str | None = None

    @model_validator(mode="after")
    def check_one(self):
        if bool(self.place_id) == bool(self.city_id):
            raise ValueError(status_code=400, detail="detected duplicates")
        return self

class paginated_bl(SQLModel):
    elements: list[bl_read]
    total: int