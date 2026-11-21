from app.dependencies import sessionDeps
from sqlmodel import select, SQLModel, func, col, Session
from app.models.city import City, PostCity, CityGet
from app.dependencies import sessionDeps
from typing import Literal
import math
from sqlalchemy import or_, cast
from app.models.trip import Trip
from app.models.trip_member import TripMember
from sqlalchemy.dialects.postgresql import JSONB
from datetime import date, timedelta

def create_city(input_city: PostCity, session: sessionDeps):
    images_collection = [img.model_dump() for img in (input_city.images or [])]
    if input_city.cover_photo_url:
        images_collection = [{"url": input_city.cover_photo_url}] + images_collection
    existance_check = session.exec(select(City).where(func.lower(input_city.name) == func.lower(City.name))).first()
    if existance_check:
        raise ValueError("this city already exists")
    new_city = City(
        country=input_city.country,
        images=images_collection,
        name=input_city.name,
        latitude=input_city.latitude,
        longitude=input_city.longitude,
        tags=input_city.tags or []
        )
    session.add(new_city)
    session.commit()
    session.refresh(new_city)
    return new_city

def get_city_by_id(ident: str, session: sessionDeps):
    city_got = session.exec(select(City).where(ident == City.id)).first()
    return city_got

def get_all_cities(session: sessionDeps, offset: int = 0, limit: int = 10):
    cities = list(session.exec(select(City).offset(offset).limit(limit).order_by(City.id)))
    return cities

def get_query_city(user_id: str, session: Session, name: str | None = None, offset: int | None = None, limit: int | None = None, tags: list[str] | None = None):
    result = select(City).order_by(City.id)
    if name:
        result = result.where(or_(col(City.name).ilike(f"%{name}%"), cast(City.tags, JSONB).contains([name])))
    if tags:
        result = result.where(cast(City.tags, JSONB).contains(tags))
    total = session.exec(select(func.count()).select_from(result.subquery())).one()
    if offset:
        result = result.offset(offset)
    if limit:
        result = result.limit(limit)
    result = session.exec(result).all()
    return result, int(total)

def get_page_city(session: Session, index: str, limit: int | None = None, exclude: str | None = None, tags: list[str] | None = None):
    query = select(City).order_by(City.id)
    if exclude:
        query = query.where(City.id != exclude)
    if tags:
        query = query.where(cast(City.tags, JSONB).contains(tags))
    total = session.exec(select(func.count()).select_from(query.subquery())).one()
    if not limit:
        query = query.offset((index - 1) * 10).limit(10)
    else:
        query = query.offset((index - 1) * limit).limit(limit)
    cities = session.exec(query)
    return list(cities), int(total)


class NearbyPlace(SQLModel):
    distance: float = 0.0
    target: CityGet

def km_between(lat1, lon1, lat2, lon2):
    dy = (lat2 - lat1) * 111
    dx = (lon2 - lon1) * 111 * math.cos(math.radians(lat1))
    return math.sqrt(dx * dx + dy * dy)

def nearby_get(session, lat: float, long: float, exclude_id: str | None = None, rating: bool = False):
    query = select(City).where(col(City.latitude).between(lat - 0.449, lat + 0.449), col(City.longitude).between(long - 0.53, long + 0.53), col(City.id) != exclude_id)
    if rating:
        query = query.order_by(City.avg_rating.desc())
    rows = session.exec(query).all()
    res: list[NearbyPlace] = []
    for place in rows:
        nb = NearbyPlace(target=CityGet(name=place.name, country=place.country, latitude=place.latitude, longitude=place.longitude, id=place.id, tags=place.tags, images=place.images, avg_rating=place.avg_rating, review_count=place.review_count), distance=km_between(lat, long, place.latitude, place.longitude))
        res.append(nb)
    res.sort(key=lambda c: c.distance)
    return res[:4]

# def city_del(session: Session, id: str):
#     query = select(City).where(City.id == id)
#     city = session.exec(query).first()
#     if not city:
#         raise ValueError("Not Found")
#     session.delete(city)
#     session.commit()
#     return city


def get_page_city_A_Z(user_id: str, session: Session, index: str, limit: int | None = None, exclude: str | None = None, tags: list[str] | None = None, desc: bool = False):
    query = select(City)
    if exclude:
        query = query.where(City.id != exclude)
    if tags:
        query = query.where(cast(City.tags, JSONB).contains(tags))
    total = session.exec(select(func.count()).select_from(query.subquery())).one()
    if not limit:
        query = query.order_by(
            func.lower(City.name).desc() if desc else func.lower(City.name), City.id
            ).offset((index - 1) * 10).limit(10)
    else:
        query = query.order_by(
            func.lower(City.name).desc() if desc else func.lower(City.name), City.id
            ).offset((index - 1) * limit).limit(limit)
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
        query = query.order_by(
            City.avg_rating.desc() if desc else City.avg_rating, City.id
            ).offset((index - 1) * 10).limit(10)
    else:
        query = query.order_by(
            City.avg_rating.desc() if desc else City.avg_rating, City.id
            ).offset((index - 1) * limit).limit(limit)
    city = session.exec(query)
    return list(city), int(total)

TrendingPeriod = Literal["week", "month", "year"]

PERIOD_DAYS: dict[str, int] = {"week": 7, "month": 30, "year": 365}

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
            func.lower(City.name),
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

def get_page_city_A_Z_search(user_id: str, session: Session, name: str | None = None, offset: int | None = None, limit: int | None = None, tags: list[str] | None = None, desc: bool = False):
    result = select(City).order_by(
        func.lower(City.name).desc() if desc else func.lower(City.name), City.id
        )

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
    result = select(City).order_by(
        City.avg_rating.desc() if desc else City.avg_rating, City.id
        )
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
            func.lower(City.name),
            City.id,
        )
    )
    if name:
        query = query.where(col(City.name).ilike(f"%{name}%"))
    if tags:
        query = query.where(cast(City.tags, JSONB).contains(tags))
    total = session.exec(select(func.count()).select_from(query.subquery())).one()
    offset = max(offset or 1, 1)
    rows = session.exec(query.offset((offset - 1) * (limit or 10)).limit((limit or 10))).all()
    place = [place for place, _count in rows]
    return place, int(total)