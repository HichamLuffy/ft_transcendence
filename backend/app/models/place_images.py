from typing import Optional, TYPE_CHECKING
from sqlmodel import SQLModel, Field
from datetime import datetime
from app.utils.id_generator import generate_id


class placeImage(SQLModel, table=True):
    __tablename__='placeimages'
    id: Optional[str] = Field(default_factory=generate_id, primary_key=True)
    place_id: Optional[str] = Field(default=None, foreign_key="places.id")
    url: Optional[str] = None
    small_url: Optional[str] = None
    source: Optional[str] = None

