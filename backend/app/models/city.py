from sqlmodel import SQLModel, Field
from typing import Optional
from app.utils.id_generator import generate_id
from sqlalchemy import JSON, Column

# class City(SQLModel, table=True):
#     __tablename__="city"
#     id: Optional[str] = Field(default=generate_id, primary_key=True)
#     name: Optional[str] = None
#     category: Optional[str] = None
#     country: Optional[str] = None
#     latitude: Optional[float] = None
#     longitude: Optional[float] = None
#     tags: list[str] = Field(default_factory=list, sa_column=Column(JSON))
#     images: list[str] = Field(default_factory=list, sa_column=Column(JSON))
    
class CitiesBase(SQLModel):
    category: Optional[str] = None
    country: Optional[str] = None
    images: list[str] = Field(default_factory=list, sa_column=Column(JSON))
    city: Optional[str] = None

class City(CitiesBase, table=True):
    __tablename__="city"
    id: Optional[str] = Field(default=generate_id, primary_key=True)
    name: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    tags: list[str] = Field(default_factory=list, sa_column=Column(JSON))
    images: list[str] = Field(default_factory=list, sa_column=Column(JSON))

class CityRead(CitiesBase):
    name: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    tags: list[str] = Field(default_factory=list, sa_column=Column(JSON))
    images: list[str] = Field(default_factory=list, sa_column=Column(JSON)) 

# from sqlmodel import SQLModel, Field
# from typing import Optional
# from app.utils.id_generator import generate_id
# from sqlalchemy import JSON, Column

# class City(SQLModel, table=True):
#     __tablename__="city"
#     id: Optional[str] = Field(default=generate_id, primary_key=True)
#     name: Optional[str] = None
#     category: Optional[str] = None
#     country: Optional[str] = None
#     latitude: Optional[float] = None
#     longitude: Optional[float] = None
#     tags: list[str] = Field(default_factory=list, sa_column=Column(JSON))
#     images: list[str] = Field(default_factory=list, sa_column=Column(JSON))
    
