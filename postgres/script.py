
#!/bin/python3

import json
import os
from dotenv import load_dotenv
from typing import Optional
from sqlalchemy import Column, JSON
from sqlmodel import SQLModel, Field, select
from datetime import datetime, timezone


from ..backend.app.utils.id_generator import generate_id
from ..backend.app.dependencies import sessionDeps

load_dotenv()

POSTGRES_USER = os.environ.get("POSTGRES_USER")
POSTGRES_PASSWORD = os.environ.get("POSTGRES_PASSWORD")
POSTGRES_DB = os.environ.get("POSTGRES_DB")




class PlacesBase(SQLModel):
    category: Optional[str] = None
    country: Optional[str] = None
    images: list[str] = Field(default_factory=list, sa_column=Column(JSON))
    city: Optional[str] = None
    tags: list[str] = Field(default_factory=list, sa_column=Column(JSON))
    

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
    tags: list[str] = Field(default_factory=list, sa_column=Column(JSON))


if __name__ == '__main__':
    with open("../dataset/places_raw.json", "r") as file:
        places_data = json.load(file)
    with open("../dataset/places_raw.json", "r") as file:
        cities_data = json.load(file)

     
    session = sessionDeps

    id_buffer_cities = []

    for city in cities_data:
        city_id = city['id']
        if city_id not in id_buffer_cities:
            id_buffer_cities.append(city_id)
        else:
            continue
        new_city = City(
            id=generate_id(),
            name=city['name'],
            category=city['category'],
            country=city['country'],
            latitude=city['latitude'],
            longitude=city['longitude'],
            tags=city['tags'],
            images=[city['cover_photo_url'], city['images']]
        )
        session.add(new_city)

    id_buffer = []

    for place in places_data:
        place_id = place['id']
        if place_id not in id_buffer:
            id_buffer.append(place_id)
        else:
            continue
    
        city_row = session.exec(select(City).where(City.name == place['city'])).first()
        new_place = Places(

            name=place['name'],
            category=place['category'],
            country=place['country'],
            city=place['city'],
            city_id=city_row.id if city_row else None,
            latitude=place['latitude'],
            longitude=place['longitude'],
            images=[place['cover_photo_url'], place['images']],
            avg_rating=0,
            review_count=0
            )
        session.add(new_place)

    session.commit()
    print('all is done')

    
    
    