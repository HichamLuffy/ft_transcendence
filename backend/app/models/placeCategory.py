from typing import Optional, TYPE_CHECKING
from sqlmodel import SQLModel, Field
from datetime import datetime, timezone
from app.utils.id_generator import generate_id

class placeCategory(SQLModel, table=True):
    __tablename__='placecategory'
    id: Optional[str] = Field(default_factory=generate_id, primary_key=True)
    name: Optional[str] = None
