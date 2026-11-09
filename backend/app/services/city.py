from app.dependencies import sessionDeps
from sqlmodel import select, SQLModel, func, col, Session
from app.models.city import City, PostCity
from app.dependencies import sessionDeps
from app.models.reviews import reviews
from fastapi import HTTPException
from typing import Literal
import math
from sqlalchemy import and_, cast
from app.models.trip_activities import TripActivity
from app.models.trip import Trip
from app.models.trip_member import TripMember
from sqlalchemy.dialects.postgresql import JSONB
from datetime import date, timedelta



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
def get_query_city(session: sessionDeps, name: str | None = None, offset: int = 0, limit: int = 10, exclusive: bool | None = None):
    q = select(City)
    if name:
        q = q.where(col(City.name).ilike(f"%{name}%"))
    if name and exclusive:
        q = q.where(func.lower(City.name) == name.strip().lower())
    total = session.exec(select(func.count()).select_from(q.subquery())).one()
    if offset:
        q = q.offset(offset)
    if limit:
        q = q.limit(limit)
    results = session.exec(q)
    results = list(results)
    return results, int(total)

# def get_page_city(session: sessionDeps, index: int = 1):
#     total = session.exec(select(func.count()).select_from(select(City).subquery())).one()
#     query = select(City).offset((index - 1) * 10).limit(10)
#     cities = session.exec(query)
#     return cities, total

def get_page_city(session: Session, index: str, limit: int | None = None, exclude: str | None = None, tags: list[str] | None = None):
    query = select(City)
    if exclude:
        query = query.where(City.id != exclude)
    if tags:
        query = query.where(cast(City.tags, JSONB).contains(tags))
    total = session.exec(select(func.count()).select_from(query.subquery())).one()
    if not limit:
        query = query.offset((index - 1) * 10).limit(10)
    else:
        query = query.offset((index - 1) * limit).limit(limit)
    places = session.exec(query)
    return list(places), int(total)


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


def get_page_city_A_Z(user_id: str, session: Session, index: str, limit: int | None = None, exclude: str | None = None, tags: list[str] | None = None, desc: bool = False):
    query = select(City)
    if exclude:
        query = query.where(City.id != exclude)
    if tags:
        query = query.where(cast(City.tags, JSONB).contains(tags))
    total = session.exec(select(func.count()).select_from(query.subquery())).one()
    if not limit:
        if not desc:
            query = query.order_by(func.lower(City.name)).offset((index - 1) * 10).limit(10)
        else:
            query = query.order_by(func.lower(City.name).desc()).offset((index - 1) * 10).limit(10)

    else:
        if not desc:
            query = query.order_by(func.lower(City.name)).offset((index - 1) * limit).limit(limit)
        else:
            query = query.order_by(func.lower(City.name).desc()).offset((index - 1) * limit).limit(limit)
    city = session.exec(query)
    return list(city), int(total)

def get_page_city_rating(session: Session, index: str, limit: int | None = None, exclude: str | None = None, tags: list[str] | None = None, desc: bool = False):
    query = select(City)
    if exclude:
        query = query.where(City.id != exclude)
    if tags:
        query = query.where(cast(City.tags, JSONB).contains(tags))
    total = session.exec(select(func.count()).select_from(query.subquery())).one()
    if not limit:
        if desc:
            query = query.order_by(City.avg_rating.desc()).offset((index - 1) * 10).limit(10)
        else:
            query = query.order_by(City.avg_rating).offset((index - 1) * 10).limit(10)
    else:
        if desc:
            query = query.order_by(City.avg_rating.desc()).offset((index - 1) * limit).limit(limit)
        else:
            query = query.order_by(City.avg_rating).offset((index - 1) * limit).limit(limit)
    city = session.exec(query)
    return list(city), int(total)

TrendingPeriod = Literal["week", "month", "year"]

PERIOD_DAYS: dict[str, int] = {"week": 7, "month": 30, "year": 365}

# def get_page_city_trending(session: Session, index: str, limit: int | None = None, exclude: str | None = None, period: TrendingPeriod | None = None, tags: list[str] | None = None):
#     today = date.today()
#     visit_date = Trip.start_date + (TripActivity.day_number - 1)
#     condition = [
#         TripActivity.is_done == True,
#         visit_date <= today
#     ]
#     if period:
#         condition.append(visit_date >= today - timedelta(days=PERIOD_DAYS[period]))
#     if tags:
#         condition.append(cast(City.tags, JSONB).contains(tags))
#     visited = (
#         select(
#             TripActivity.place_id.label("place_id"),
#             func.count(func.distinct(TripMember.user_id)).label("visited_count"),
#         )
#         .select_from(TripActivity)
#         .join(Trip, Trip.id == TripActivity.trip_id)
#         .join(TripMember, TripMember.trip_id == Trip.id)
#         .where(*condition)
#         .group_by(TripActivity.place_id)
#         .subquery()
#     )
#     visited_count = func.coalesce(visited.c.visited_count, 0)
#     query = (
#         select(City, visited_count.label("visited_count"))
#         .outerjoin(visited, visited.c.place_id == City.id)
#         .where(City.id != exclude)
#         .order_by(
#             visited_count.desc(),
#             City.avg_rating.desc().nulls_last(),
#             City.name,
#             City.id,

#         )
#     )
#     total = session.exec(select(func.count()).select_from(query.subquery())).one()
#     if not limit:
#         rows = session.exec(query.offset((index - 1) * 10).limit(10)).all()
#     else:
#         rows = session.exec(query.offset((index - 1) * limit).limit(limit)).all()
#     city = [city for city, _count in rows]
#     return city, int(total)

def get_page_city_trending(session: Session, index: str, limit: int | None = None, exclude: str | None = None, period: TrendingPeriod | None = None, tags: list[str] | None = None):
    today = date.today()
    condition = [
        Trip.start_date <= today
    ]
    if period:
        condition.append(Trip.start_date >= today - timedelta(days=PERIOD_DAYS[period]))
    # removed the tags filter from here
    visited = (
        select(
            Trip.destination_city_id.label("place_id"),
            func.count(func.distinct(TripMember.user_id)).label("visited_count"),
        )
        .select_from(Trip)
        .join(TripMember, TripMember.trip_id == Trip.id)
        .where(*condition)
        .group_by(Trip.destination_city_id)
        .subquery()
    )
    visited_count = func.coalesce(visited.c.visited_count, 0)
    query = (
        select(City, visited_count.label("visited_count"))
        .outerjoin(visited, visited.c.place_id == City.id)
        .where(City.id != exclude)
        .order_by(
            visited_count.desc(),
            # City.avg_rating.desc().nulls_last(),
            City.name,
            City.id,
        )
    )
    if tags:
        query = query.where(cast(City.tags, JSONB).contains(tags))
    total = session.exec(select(func.count()).select_from(query.subquery())).one()
    if not limit:
        rows = session.exec(query.offset((index - 1) * 10).limit(10)).all()
    else:
        rows = session.exec(query.offset((index - 1) * limit).limit(limit)).all()
    city = [city for city, _count in rows]
    return city, int(total)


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

def get_page_city_A_Z_search(user_id: str, session: Session, name: str | None = None, offset: int | None = None, limit: int | None = None, tags: list[str] | None = None, desc: bool = False):
    if not desc:
        result = select(City).order_by(City.name)
    else:
        result = select(City).order_by(City.name.desc())

    if name:
        result = result.where(col(City.name).ilike(f"%{name}%"))
    if tags:
        result = result.where(cast(City.tags, JSONB).contains(tags))
    total = session.exec(select(func.count()).select_from(result.subquery())).one()
    if offset:
        result = result.offset(offset)
    if limit:
        result = result.limit(limit)
    result = session.exec(result)
    result = list(result)
    return result, int(total)

def get_page_city_rating_search(session: Session, name: str | None = None, offset: int | None = None, limit: int | None = None, tags: list[str] | None = None, desc: bool = False):
    if desc:
        result = select(City).order_by(City.avg_rating.desc())
    else:
        result = select(City).order_by(City.avg_rating)
    if name:
        result = result.where(col(City.name).ilike(f"%{name}%"))
    if tags:
        result = result.where(cast(City.tags, JSONB).contains(tags))
    total = session.exec(select(func.count()).select_from(result.subquery())).one()
    if offset:
        result = result.offset(offset)
    if limit:
        result = result.limit(limit)
    result = session.exec(result)
    result = list(result)
    return result, int(total)

# def get_page_city_trending_search(session: Session, name: str | None = None, offset: int | None = None, limit: int | None = None, period: TrendingPeriod | None = None, tags: list[str] | None = None):
#     today = date.today()
#     visit_date = Trip.start_date + (TripActivity.day_number - 1)
#     condition = [
#         TripActivity.is_done == True,
#         visit_date <= today
#     ]
#     if period:
#         condition.append(visit_date >= today - timedelta(days=PERIOD_DAYS[period]))
#     if tags:
#         condition.append(cast(City.tags, JSONB).contains(tags))
#     visited = (
#         select(
#             TripActivity.place_id.label("place_id"),
#             func.count(func.distinct(TripMember.user_id)).label("visited_count"),
#         )
#         .select_from(TripActivity)
#         .join(Trip, Trip.id == TripActivity.trip_id)
#         .join(TripMember, TripMember.trip_id == Trip.id)
#         .where(*condition)
#         .group_by(TripActivity.place_id)
#         .subquery()
#     )
#     visited_count = func.coalesce(visited.c.visited_count, 0)
#     query = (
#         select(City, visited_count.label("visited_count"))
#         .outerjoin(visited, visited.c.place_id == City.id)
#         .where(City.name).ilike(f"%${name}%")
#         .order_by(
#             visited_count.desc(),
#             City.avg_rating.desc().nulls_last(),
#             City.name,
#             City.id,

#         )
#     )
#     total = session.exec(select(func.count()).select_from(query.subquery())).one()
#     if not limit:
#         rows = session.exec(query.offset((offset - 1) * 10).limit(10)).all()
#     else:
#         rows = session.exec(query.offset((offset - 1) * limit).limit(limit)).all()
#     place = [place for place, _count in rows]
#     return place, int(total)

def get_page_city_trending_search(session: Session, name: str | None = None, offset: int | None = None, limit: int | None = None, period: TrendingPeriod | None = None, tags: list[str] | None = None):
    today = date.today()
    condition = [
        Trip.start_date <= today
    ]
    if period:
        condition.append(Trip.start_date >= today - timedelta(days=PERIOD_DAYS[period]))
    visited = (
        select(
            Trip.destination_city_id.label("place_id"),
            func.count(func.distinct(TripMember.user_id)).label("visited_count"),
        )
        .select_from(Trip)
        .join(TripMember, TripMember.trip_id == Trip.id)
        .where(*condition)
        .group_by(Trip.destination_city_id)
        .subquery()
    )
    visited_count = func.coalesce(visited.c.visited_count, 0)
    query = (
        select(City, visited_count.label("visited_count"))
        .outerjoin(visited, visited.c.place_id == City.id)
        .order_by(
            visited_count.desc(),
            # City.avg_rating.desc().nulls_last(),
            City.name,
            City.id,
        )
    )
    if name:
        query = query.where(col(City.name).ilike(f"%{name}%"))
    if tags:
        query = query.where(cast(City.tags, JSONB).contains(tags))
    total = session.exec(select(func.count()).select_from(query.subquery())).one()
    offset = offset or 1
    if not limit:
        rows = session.exec(query.offset((offset - 1) * 10).limit(10)).all()
    else:
        rows = session.exec(query.offset((offset - 1) * limit).limit(limit)).all()
    place = [place for place, _count in rows]
    return place, int(total)