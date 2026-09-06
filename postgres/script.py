#!/bin/python3

import json
import os
from dotenv import load_dotenv
from sqlalchemy.orm import declarative_base
from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from datetime import datetime, timezone

base = declarative_base()

load_dotenv()

POSTGRES_USER = os.environ.get("POSTGRES_USER")
POSTGRES_PASSWORD = os.environ.get("POSTGRES_PASSWORD")
POSTGRES_DB = os.environ.get("POSTGRES_DB")

class placeCategory(base):
    __tablename__ = 'placeCategory'
    name = Column(String)
    id = Column(Integer, primary_key=True)

class Country(base):
    __tablename__ = 'country'
    id = Column(Integer, primary_key=True)
    name = Column(String)
    code = Column(String)

class placeImages(base):
    __tablename__ = 'placeimages'
    id = Column(Integer, primary_key=True)
    place_id = Column(String, ForeignKey('places.id'))
    url = Column(String)
    small_url = Column(String)
    source = Column(String)

class Places(base):
    __tablename__ = 'places'
    name = Column(String)
    category_id = Column(Integer, ForeignKey('placeCategory.id'))
    country_id = Column(Integer, ForeignKey('country.id'))
    latitude = Column(Float)
    longitude = Column(Float)
    cover_image_id = Column(Integer, ForeignKey('placeimages.id'), nullable=True)
    avg_rating = Column(Float)
    review_count = Column(Integer)
    created_at = Column(DateTime)
    id = Column(String, primary_key=True)


if __name__ == '__main__':
    with open("/places_raw.json", "r") as file:
        data = json.load(file)

    
    engine = create_engine(f'postgresql://{POSTGRES_USER}:{POSTGRES_PASSWORD}@localhost:5432/{POSTGRES_DB}')
    base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine)
    session = Session()


    category_arr = []
    countries_arr = []
    # places_arr = []
    placeimages_arr = []


    category_types = []
    names_of_countries = []
    pl_dup = []
    ids = []
    index = 0

    existing = session.query(placeCategory).first()
    if existing is None:
        for place in data:
            place_category = place['category']
            if place_category not in category_types:
                category_types.append(place_category)
            else:
                continue
            new_category = placeCategory(name=place['category'], id=index)
            index += 1
            category_arr.append(new_category)
            session.add(new_category)

        session.flush()

        index = 0

        for place in data:
            place_country = place['country']
            if place_country not in names_of_countries:
                names_of_countries.append(place_country)
            else:
                continue
            new_country = Country(id=index, code=None, name=place_country)
            index += 1
            countries_arr.append(new_country)
            session.add(new_country)


        session.flush()

        index = 0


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
        #         new_image = placeImages(id=index, place_id=place_idx, url=image['url'], small_url=image['small_url'], source=place['cover_photo_url'])
        #         index += 1
        #         placeimages_arr.append(new_image)
        #         session.add(new_image)


        # session.flush()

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
        #     cover_image_idx = None

        #     for i in range(len(category_arr)):
        #         if category_arr[i].name == place_category:
        #             category_idx = category_arr[i].id

        #     for i in range(len(countries_arr)):
        #         if countries_arr[i].name == place_country:
        #             country_idx = countries_arr[i].id

        #     for i in range(len(placeimages_arr)):
        #         if placeimages_arr[i].place_id == place_idx and (place['cover_photo_url'] == placeimages_arr[i].url or place['cover_photo_url'] == placeimages_arr[i].small_url):
        #             cover_image_idx = placeimages_arr[i].id

        #     new_place = Places(name=place_name, latitude=place_latitude, longitude=place_longitude, id=place_idx,cover_image_id=cover_image_idx, category_id=category_idx, country_id=country_idx, created_at=datetime.now(timezone.utc))
        #     # places_arr.append(new_place)
        #     session.add(new_place)
            

        ids.clear()
        for place in data:
            place_name = place['name']
            place_latitude = place['latitude']
            place_longitude = place['longitude']
            place_idx = place['id']
            place_category = place['category']
            place_country = place['country']

            pl_data = [place_latitude, place_longitude]
            if pl_data not in pl_dup and place_idx not in ids:
                ids.append(place_idx)
                pl_dup.append(pl_data)
            else:
                continue

            category_idx = 0
            country_idx = 0
            for i in range(len(category_arr)):
                if category_arr[i].name == place_category:
                    category_idx = category_arr[i].id
            for i in range(len(countries_arr)):
                if countries_arr[i].name == place_country:
                    country_idx = countries_arr[i].id

            new_place = Places(name=place_name, latitude=place_latitude, longitude=place_longitude, id=place_idx, cover_image_id=None, category_id=category_idx, country_id=country_idx, created_at=datetime.now(timezone.utc))
            session.add(new_place)

        session.flush()


        index = 0
        ids.clear()
        cover_lookup = {}

        for place in data:
            place_idx = place['id']
            place_images = place['images']
            if place_idx not in ids:
                ids.append(place_idx)
            else:
                continue
            if not place_images:
                continue
            for image in place_images:
                if not image:
                    continue
                new_image = placeImages(id=index, place_id=place_idx, url=image['url'], small_url=image['small_url'], source="unsplash")
                if image['url'] == place.get('cover_photo_url'):
                    cover_lookup[place_idx] = index
                index += 1
                session.add(new_image)

        session.flush()

        for place_idx, cover_id in cover_lookup.items():
            place_obj = session.get(Places, place_idx)
            place_obj.cover_image_id = cover_id



        session.commit()
    print('all is done')
    # for i in range(len(places_arr)):
    #     print(f"name:{places_arr[i].name}, cat_id:{places_arr[i].category_id}, count_id:{places_arr[i].country_id}, lat:{places_arr[i].latitude}, long:{places_arr[i].longitude}, ciid{places_arr[i].cover_image_id}, id:{places_arr[i].id}")
    #     print()
    
    # for i in range(len(category_arr)):
    #     print(f"name:{category_arr[i].name}, id:{category_arr[i].id}")
    #     print()


    # for place in data:
    #     place_category = place['category']

    #     # print(category_arr.index(place_category))

    # for i in range(len(category_arr)):
    #     print(category_arr[i].name)

    # for place in placeimages_arr:
    #     print(f"{place.source}, {place.id}, {place.place_id}")
                
    # print(data[0])
    # _places = Places()
    # _placeimages = placeImages()
    # _country = Country()
    # _placecategory = placeCategory()