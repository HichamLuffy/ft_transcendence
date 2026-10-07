from typing import Optional
from sqlmodel import SQLModel, Field
from pydantic import field_validator
from datetime import datetime, timezone
from app.utils.id_generator import generate_id
from sqlalchemy import Column, JSON
from app.services.top_category import top_category 
# class Places(SQLModel, table=True):
#     __tablename__='places'
#     id: Optional[str] = Field(default_factory=generate_id, primary_key=True)
#     name: Optional[str] = None
#     category: Optional[str] = None
#     country: Optional[str] = None
#     city: Optional[str] = None
#     city_id: Optional[str] = Field(default=None, foreign_key="city.id")
#     latitude: Optional[float] = None
#     longitude: Optional[float] = None
#     images: list[str] = Field(default_factory=list, sa_column=Column(JSON))
#     avg_rating: Optional[int] = None
#     review_count: Optional[int] = None
#     created_at: Optional[datetime] = Field(default_factory=lambda: datetime.now(timezone.utc))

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
    review_count: Optional[int] = None
    avg_rating: Optional[int] = None

# class PlacesRead(Places): this couldnt work cuz when we inherit from a Table=True class SQLmodel tries to rebuild data members that are in the class inherited from and from any parent class it has. here it crashes cuz it tries to create the images data member in PlacesBase and there is no list[str] type in SQL
#     pass
# city: placeBase = city_id.name
class PlaceImage(SQLModel):
    url: Optional[str] = None
    small_url: Optional[str] = None


class PlacesRead(PlacesBase):
    # PlacesBase declares images as list[str], but what is actually stored (see
    # create_place and the dataset) is a list of {url, small_url} objects. Reading
    # a place with photos therefore failed response validation (HTTP 500) and the
    # frontend showed "This place doesn't exist". Override the type for reads only;
    # the Places table column is JSON, so no migration is needed.
    images: list[PlaceImage] = Field(default_factory=list)
    id: Optional[str] = None
    name: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None

    @field_validator("images", mode="before")
    @classmethod
    def _normalize_images(cls, v):
        # Tolerate NULL and legacy rows that stored plain URL strings.
        if v is None:
            return []
        return [{"url": i} if isinstance(i, str) else i for i in v]

class imageItem(SQLModel):
    url: Optional[str] = None
    small_url: Optional[str] = None

class PlacePost(SQLModel):
    # id: str
    name: str
    category: str
    country: str
    latitude: float
    longitude: float
    tags: list[str]
    city: str
    images: list[imageItem]
    cover_photo_url: Optional[str] = None

# from typing import Optional
# from sqlmodel import SQLModel, Field
# from datetime import datetime, timezone
# from app.utils.id_generator import generate_id
# from sqlalchemy import Column, JSON

# class Places(SQLModel, table=True):
#     __tablename__='places'
#     id: Optional[str] = Field(default_factory=generate_id, primary_key=True)
#     name: Optional[str] = None
#     category: Optional[str] = None
#     country: Optional[str] = None
#     city: Optional[str] = None
#     city_id: Optional[str] = Field(default=None, foreign_key="city.id")
#     latitude: Optional[float] = None
#     longitude: Optional[float] = None
#     images: list[str] = Field(default_factory=list, sa_column=Column(JSON))
#     avg_rating: Optional[int] = None
#     review_count: Optional[int] = None
#     created_at: Optional[datetime] = Field(default_factory=lambda: datetime.now(timezone.utc))

# # class PlacesBase(SQLModel):
# #     # country_id: Optional[str] = Field(default=None, foreign_key("country.id"))
# #     # category_id: Optional[str] = Field(default=None, foreign_key("category.id"))
# #     country: str = Field(default="unknown")
# #     category: Optional[str] = Field(default=None)
# #     # cover_image_id: Optional[str] = Field(default=None, foreign_key(""))
# #     images: list[str]
    

# # class Place(PlacesBase, table=True):
# #     __tablename__='places'
# #     # city_id: Optional[str] = Field(default=None, foreign_key)
# #     city: Optional[str] = None
# #     name: Optional[str] = None
# #     latitude: Optional[float] = None
# #     longitude: Optional[float] = None
# #     # category: