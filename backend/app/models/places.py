from typing import Optional
from sqlmodel import SQLModel, Field
from pydantic import field_validator
from datetime import datetime, timezone
from app.utils.id_generator import generate_id
from sqlalchemy import Column, JSON
from app.services.top_category import top_category 

class PlacesBase(SQLModel):
    country: Optional[str] = None
    images: list[str] = Field(default_factory=list, sa_column=Column(JSON))
    city: Optional[str] = None
    tags: list[str] = Field(default_factory=list, sa_column=Column(JSON))
    category_scores: dict[str, int] = Field(default_factory=dict, sa_column=Column(JSON, server_default="{}"),)
    top_category: Optional[str] = Field(default=None)
    

class Places(PlacesBase, table=True):
    __tablename__='places'
    id: Optional[str] = Field(default_factory=generate_id, primary_key=True)
    city_id: Optional[str] = Field(default=None, foreign_key="city.id")
    name: Optional[str] =  Field(default=None, max_length=72, min_length=3)
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    created_at: Optional[datetime] = Field(default_factory=lambda: datetime.now(timezone.utc))
    review_count: int = 0
    avg_rating: float = 0
    # bucket_list_existance: bool = False

class PlaceImage(SQLModel):
    url: Optional[str] = None
    small_url: Optional[str] = None


class PlacesRead(PlacesBase):
    images: list[PlaceImage] = Field(default_factory=list)
    id: Optional[str] = None
    name: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    review_count: int = 0
    avg_rating: float = 0
    city_id: Optional[str] = None
    # bucket_list_existance: bool = False

    @field_validator("images", mode="before")
    @classmethod
    def _normalize_images(cls, v):
        if v is None:
            return []
        return [{"url": i} if isinstance(i, str) else i for i in v]

class PlacePost(SQLModel):
    name: str
    category: str
    country: str
    latitude: float
    longitude: float
    tags: list[str]
    city: str
    images: list[PlaceImage]
    cover_photo_url: Optional[str] = None
    review_count: int = 0
    avg_rating: float = 0

class PlaceGet(SQLModel):
    name: str
    category: None
    country: None
    longitude: float
    latitude: float
    tags: list[str]

