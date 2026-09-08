from typing import Optional
from sqlmodel import SQLModel, Field
from datetime import datetime, timezone
from app.utils.id_generator import generate_id
from sqlalchemy import Column, String, ForeignKey

# if TYPE_CHECKING:
#     import 

class Places(SQLModel, table=True):
    __tablename__='places'
    id: Optional[str] = Field(default_factory=generate_id, primary_key=True)
    name: Optional[str] = None
    category_id: Optional[str] = Field(default=None, foreign_key="placecategory.id")
    country_id: Optional[str] = Field(default=None, foreign_key="country.id")
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    cover_image_id: Optional[str] = Field(default=None, sa_column=Column(String, ForeignKey('placeimages.id', use_alter=True, name='fk_places_cover_image_id'), nullable=True))
    avg_rating: Optional[int] = None
    review_count: Optional[int] = None
    created_at: Optional[datetime] = Field(default_factory=lambda: datetime.now(timezone.utc))

