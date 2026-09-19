
# class placeCategory(base):
#     __tablename__ = 'placecategory'
#     name = Column(String)
#     id = Column(Integer, primary_key=True)

# class Country(base):
#     __tablename__ = 'country'
#     id = Column(Integer, primary_key=True)
#     name = Column(String)
#     code = Column(String)

# class placeImages(base):
#     __tablename__ = 'placeimages'
#     id = Column(Integer, primary_key=True)
#     place_id = Column(String, ForeignKey('places.id'))
#     url = Column(String)
#     small_url = Column(String)
#     source = Column(String)

# class Places(base):
#     __tablename__ = 'places'
#     name = Column(String)
#     category_id = Column(Integer, ForeignKey('placeCategory.id'))
#     country_id = Column(Integer, ForeignKey('country.id'))
#     latitude = Column(Float)
#     longitude = Column(Float)
#     cover_image_id = Column(Integer, ForeignKey('placeimages.id'), nullable=True)
#     avg_rating = Column(Float)
#     review_count = Column(Integer)
#     created_at = Column(DateTime)
#     id = Column(String, primary_key=True)
#!/bin/python3

import json
import os
from dotenv import load_dotenv
from sqlalchemy.orm import declarative_base
from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, JSON
from sqlalchemy import create_engine
from sqlmodel import Session
from datetime import datetime, timezone
from sqlmodel import SQLModel, Field, select
from typing import Optional

import secrets
import string

ALPHANUMERIC = string.ascii_letters + string.digits  # a-z, A-Z, 0-9
LENGHT = 7
def generate_id():
    return "".join(secrets.choice(ALPHANUMERIC) for _ in range(LENGHT))


# base = declarative_base()

load_dotenv()

POSTGRES_USER = os.environ.get("POSTGRES_USER")
POSTGRES_PASSWORD = os.environ.get("POSTGRES_PASSWORD")
POSTGRES_DB = os.environ.get("POSTGRES_DB")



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


class City(SQLModel, table=True):
    __tablename__="city"
    id: Optional[str] = Field(default=generate_id, primary_key=True)
    name: Optional[str] = None
    category: Optional[str] = None
    country: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    tags: list[str] = Field(default_factory=list, sa_column=Column(JSON))
    images: list[str] = Field(default_factory=list, sa_column=Column(JSON))


if __name__ == '__main__':
    with open("../dataset/places_raw.json", "r") as file:
        places_data = json.load(file)
    with open("../dataset/places_raw.json", "r") as file:
        cities_data = json.load(file)

    
    engine = create_engine(f'postgresql://{POSTGRES_USER}:{POSTGRES_PASSWORD}@localhost:5432/{POSTGRES_DB}')
    SQLModel.metadata.create_all(engine)
    session = Session(engine)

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

    # print("\n--- Cities in database ---")
    # all_cities = session.exec(select(City)).all()
    # for city in all_cities:
    #     print(f"{city.id} | {city.name} | {city.country} | {city.category}")

    # print(f"\nTotal cities: {len(all_cities)}")

    # print("\n--- Places in database ---")
    # all_places = session.exec(select(Places)).all()
    # for place in all_places:
    #     print(f"{place.id} | {place.name} | city_id={place.city_id} | {place.country}")

    # print(f"\nTotal places: {len(all_places)}")


    # category_arr = []
    # countries_arr = []
    # places_arr = []
    # placeimages_arr = []


    # category_types = []
    # names_of_countries = []
    # pl_dup = []
    # ids = []
    # index = 0

    # existing = session.query(placeCategory).first()
    # if existing is None:
        # for place in data:
        #     place_category = place['category']
        #     if place_category not in category_types:
        #         category_types.append(place_category)
        #     else:
        #         continue
        #     new_category = placeCategory(name=place['category'], id=index)
        #     index += 1
        #     category_arr.append(new_category)
        #     session.add(new_category)

        # session.flush()

        # index = 0

        # for place in data:
        #     place_country = place['country']
        #     if place_country not in names_of_countries:
        #         names_of_countries.append(place_country)
        #     else:
        #         continue
        #     new_country = Country(id=index, code=None, name=place_country)
        #     index += 1
        #     countries_arr.append(new_country)
        #     session.add(new_country)


        # session.flush()

        # index = 0


        # ids.clear()
        # for place in data:
        #     place_name = place['name']
        #     place_latitude = place['latitude']
        #     place_longitude = place['longitude']
        #     place_idx = place['id']
        #     place_category = place['category']
        #     place_country = place['country']

        #     pl_data = [place_latitude, place_longitude]
        #     if pl_data not in pl_dup and place_idx not in ids:
        #         ids.append(place_idx)
        #         pl_dup.append(pl_data)
        #     else:
        #         continue

        #     category_idx = 0
        #     country_idx = 0
        #     for i in range(len(category_arr)):
        #         if category_arr[i].name == place_category:
        #             category_idx = category_arr[i].id
        #     for i in range(len(countries_arr)):
        #         if countries_arr[i].name == place_country:
        #             country_idx = countries_arr[i].id

        #     new_place = Places(name=place_name, latitude=place_latitude, longitude=place_longitude, id=place_idx, cover_image_id=None, category_id=category_idx, country_id=country_idx, created_at=datetime.now(timezone.utc))
        #     session.add(new_place)

        # session.flush()


        # index = 0
        # ids.clear()
        # cover_lookup = {}

        # for place in data:
        #     place_idx = place['id']
        #     place_images = place['images']
        #     if place_idx not in ids:
        #         ids.append(place_idx)
        #     else:
        #         continue
        #     if not place_images:
        #         continue
        #     for image in place_images:
        #         if not image:
        #             continue
        #         new_image = placeImages(id=index, place_id=place_idx, url=image['url'], small_url=image['small_url'], source="unsplash")
        #         if image['url'] == place.get('cover_photo_url'):
        #             cover_lookup[place_idx] = index
        #         index += 1
        #         session.add(new_image)

        # session.flush()

        # for place_idx, cover_id in cover_lookup.items():
        #     place_obj = session.get(Places, place_idx)
        #     place_obj.cover_image_id = cover_id

