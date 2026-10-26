from sqlmodel import SQLModel, Field
from typing import Optional
from app.utils.id_generator import generate_id
from sqlalchemy import JSON, Column

class CityImages(SQLModel):
    url: str
    small_url: str


class PostCity(SQLModel):
    name: str
    category: str
    country: str
    latitude: float
    longitude: float
    tags: Optional[list[str]] = None
    images: Optional[list[CityImages]] = None
    cover_photo_url: Optional[str] = None


class imageUrls(SQLModel):
    url: Optional[str] = None
    small_url: Optional[str] = None


class CityGet(SQLModel):
    name: str
    category: str
    country: str
    latitude: float
    longitude: float
    id: str
    tags: list[str]
    images: list[imageUrls]
    avg_rating: float = 0
    review_count: int = 0


    
class CitiesBase(SQLModel):
    category: Optional[str] = None
    country: Optional[str] = None
    images: list[str] = Field(default_factory=list, sa_column=Column(JSON))

class City(CitiesBase, table=True):
    __tablename__="city"
    id: Optional[str] = Field(default_factory=generate_id, primary_key=True)
    name: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    avg_rating: float = 0
    review_count: int = 0
    tags: list[str] = Field(default_factory=list, sa_column=Column(JSON))

