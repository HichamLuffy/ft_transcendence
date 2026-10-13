from app.dependencies import sessionDeps
from sqlmodel import select, SQLModel, func
from app.models.city import City, PostCity
from app.dependencies import sessionDeps
from typing import Optional
import math



def create_city(input_city: PostCity, session: sessionDeps):
    images_collection = [img.model_dump() for img in input_city.images]
    if input_city.cover_photo_url:
        images_collection = [{"url": input_city.cover_photo_url}] + images_collection
    new_city = City(
        category=input_city.category,
        country=input_city.country,
        images=images_collection,
        name=input_city.name,
        latitude=input_city.latitude,
        longitude=input_city.longitude,
        tags=input_city.tags
        )
    session.add(new_city)
    session.commit()
    session.refresh(new_city)
    return new_city

def get_city_by_id(ident: str, session: sessionDeps):
    city_got = session.exec(select(City).where(ident == City.id)).first()
    return city_got

def get_all_cities(session: sessionDeps, offset: int = 0, limit: int = 10):
    cities = list(session.exec(select(City).offset(offset).limit(limit)))
    # total = session.exec(select(func.count()).select_from(select(City).subquery())).one()
    # cities.append(int(total))
    # cities.append(math.ceil(int(total) / limit))
    return cities

# def get_quary_city(session: sessionDeps, name: str | None = None, offset: int | None = None, limit: int | None = None):
#     results = select(City)
#     if name:
#         results = results.where(City.name == name)
#     if offset:
#         results = results.offset(offset)
#     if limit:
#         results = results.limit(limit)
#     total = session.exec(select(func.count().select_from(results.subquery()))).one()
#     results = list(session.exec(results))
#     results.append(int(total))
#     results.append(math.ceil(int(total) / limit))
#     return results
def get_quary_city(session: sessionDeps, name: str | None = None, offset: int = 0, limit: int = 10):
    q = select(City)
    if name:
        q = q.where(City.name == name)
    # total = session.exec(select(func.count()).select_from(q.subquery())).one()
    results = list(session.exec(q.offset(offset).limit(limit)))
    # results.append(int(total))
    # results.append(math.ceil(int(total) / limit))
    return results

def get_page_city(session: sessionDeps, index: int = 1):
    total = select(func.count()).select_from(select(City).subquery()).one()
    query = select(City).offset((index - 1) * 10).limit(10)
    cities = session.exec(query)
    return cities, total