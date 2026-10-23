from app.dependencies import sessionDeps
from sqlmodel import select, SQLModel, func, col, Session
from app.models.city import City, PostCity
from app.dependencies import sessionDeps
from app.models.reviews import reviews
from fastapi import HTTPException
from typing import Optional
import math
from sqlalchemy import and_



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
def get_query_city(session: sessionDeps, name: str | None = None, offset: int = 0, limit: int = 10):
    q = select(City)
    if name:
        q = q.where(col(City.name).ilike(f"%{name}%"))
    total = session.exec(select(func.count()).select_from(q.subquery())).one()
    if offset:
        q = q.offset(offset)
    if limit:
        q = q.limit(limit)
    results = session.exec(q)
    results = list(results)
    # results.append(int(total))
    # results.append(math.ceil(int(total) / limit))
    return results, int(total)

def get_page_city(session: sessionDeps, index: int = 1):
    total = session.exec(select(func.count()).select_from(select(City).subquery())).one()
    query = select(City).offset((index - 1) * 10).limit(10)
    cities = session.exec(query)
    return cities, total

class NearbyPLace(SQLModel):
    distance: float = 0.0
    target: City


def km_between(lat1, lon1, lat2, lon2):
    dy = (lat2 - lat1) * 111
    dx = (lon2 - lon1) * 111 * math.cos(math.radians(lat1))
    return math.sqrt(dx * dx + dy * dy)

def nearby_get(session, lat: float, long: float, exclude_id: str | None = None, rating: bool = False):
    query = select(City).where(col(City.latitude).between(lat - 0.449, lat + 0.449), col(City.longitude).between(long - 0.53, long + 0.53), col(City.id) != exclude_id)
    if rating:
        query = query.order_by(City.avg_rating.desc())
    rows = session.exec(query).all()
    res: list[NearbyPLace] = []
    for place in rows:
        nb = NearbyPLace(target=place, distance=km_between(lat, long, place.latitude, place.longitude))
        res.append(nb)
    res.sort(key=lambda c: c.distance)
    return res[:4]

def city_del(session: Session, id: str):
    query = select(City).where(City.id == id)
    city = session.exec(query).first()
    session.delete(city)
    return city

# def city_update(session: Session, id: str, avg_rating: int, review_count: int):
#     city = session.get(City, id)
#     if city is None:
#         raise HTTPException(status_code=404, detail="not found")
#     if review_count == 1:
#         city.review_count = city.review_count + 1
#     if avg_rating == 1:
#         res = session.exec(select(func.avg(reviews.rating))).one()
#         city.avg_rating = int(res)
#     session.add(city)
#     session.commit()
#     session.refresh(city)
#     return city