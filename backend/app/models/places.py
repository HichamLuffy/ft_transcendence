from typing import Optional
from sqlmodel import SQLModel, Field
from datetime import datetime, timezone
from app.utils.id_generator import generate_id
from sqlalchemy import Column, JSON

class Places(SQLModel, table=True):
    __tablename__='places'
    id: Optional[str] = Field(default_factory=generate_id, primary_key=True)
    name: Optional[str] = None
    category: Optional[str] = None
    country: Optional[str] = None
    city: Optional[str] = None
    city_id: Optional[str] = Field(default=None, foreign_key="city.id")
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    images: list[str] = Field(default_factory=list, sa_column=Column(JSON))
    avg_rating: Optional[int] = None
    review_count: Optional[int] = None
    created_at: Optional[datetime] = Field(default_factory=lambda: datetime.now(timezone.utc))

# class PlacesBase(SQLModel):
#     # country_id: Optional[str] = Field(default=None, foreign_key("country.id"))
#     # category_id: Optional[str] = Field(default=None, foreign_key("category.id"))
#     country: str = Field(default="unknown")
#     category: Optional[str] = Field(default=None)
#     # cover_image_id: Optional[str] = Field(default=None, foreign_key(""))
#     images: list[str]
    

# class Place(PlacesBase, table=True):
#     __tablename__='places'
#     # city_id: Optional[str] = Field(default=None, foreign_key)
#     city: Optional[str] = None
#     name: Optional[str] = None
#     latitude: Optional[float] = None
#     longitude: Optional[float] = None
#     # category:
