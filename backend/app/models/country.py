from datetime import datetime, timezone
from sqlmodel import SQLModel, Field
from typing import Optional, TYPE_CHECKING
from app.utils.id_generator import generate_id


class Country(SQLModel, table=True):
    __tablename__='country'
    id: Optional[str] = Field(default_factory=generate_id, primary_key=True)
    name: Optional[str] = None
    code: Optional[str] = None