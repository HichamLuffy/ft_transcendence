from sqlmodel import select, func, col, Session, SQLModel
from typing import Literal
from app.models.places import Places, PlacePost, PlacesRead
# from fastapi import HTTPException
from app.models.city import City
from app.models.trip_activities import ActivityCategory
from app.services.top_category import top_category
import math
from sqlalchemy import and_, cast
from sqlalchemy.dialects.postgresql import JSONB
from app.models.trip import Trip
from app.models.trip_member import TripMember
from app.models.trip_activities import TripActivity
from datetime import date, timedelta

# from app.models.trip import TripCityRead, Trip
# class imageItem(SQLModel):
#     url: Optional[str] = None
#     small_url: Optional[str] = None

# class PlacePost(SQLModel):
#     # id: str
#     name: str
#     category: str
#     country: str
#     latitude: float
#     longitude: float
#     tags: list[str]
#     city: str
#     images: list[imageItem]
#     cover_photo_url: Optional[str] = None

def create_place(session: Session, input_place: PlacePost):
    images_collection = [img.model_dump() for img in input_place.images]
    existence_test = session.exec(select(Places).where(Places.name == input_place.name)).first()
    if existence_test:
        raise ValueError("place already exists")
    if input_place.cover_photo_url:
        images_collection = [{"url": input_place.cover_photo_url}] + images_collection
    city_selected = session.exec(select(City).where(City.name == input_place.city)).first()
    if not city_selected:
        raise ValueError('couldnt fill city_id')
    else:
        new_place = Places(name=input_place.name, category=input_place.category, country=input_place.country, latitude=input_place.latitude, longitude=input_place.longitude, tags=input_place.tags, city=input_place.city, images=images_collection, city_id=city_selected.id)
    session.add(new_place)
    session.commit()
    session.refresh(new_place)
    return new_place

def fetch_place_by_id(session: Session, ident: str):
    place = session.exec(select(Places).where(Places.id == ident)).first()
    return place

def get_places(session: Session, offset: int = 0, limit: int = 10):
    # total = session.exec(select(func.count()).select_from(select(Places).subquery())).one()
    cities = list(session.exec(select(Places).offset(offset).limit(limit)))
    # cities.append(int(total))
    # cities.append(math.ceil(int(total) / limit))
    return cities

def add_point(session, place_id, category, amount):
    if not place_id:
        raise ValueError('invalid place_id')
    Place = session.get(Places, place_id)
    if not Place:
        raise ValueError('Place doesnt exist')
    cat = ActivityCategory(category).value
    if cat == 'other':
        return
    scores = dict(Place.category_scores or {})
    scores[cat] = max(0, scores.get(cat) + amount)
    Place.category_scores = scores
    Place.category = top_category(scores)
    session.add(Place)
    session.commit()

def get_data_query(session: Session, name: str | None = None, offset: int | None = None, limit: int | None = None):
    result = select(Places).order_by(Places.name)
    if name:
        result = result.where(col(Places.name).ilike(f"%{name}%"))
    total = session.exec(select(func.count()).select_from(result.subquery())).one()
    if offset:
        result = result.offset(offset)
    if limit:
        result = result.limit(limit)
    result = session.exec(result)
    result = list(result)
    return result, int(total)

# /nearby/?lat=&long

class NearbyPLace(SQLModel):
    distance: float = 0.0
    target: PlacesRead

def km_between(lat1, lon1, lat2, lon2):
    dy = (lat2 - lat1) * 111
    dx = (lon2 - lon1) * 111 * math.cos(math.radians(lat1))
    return math.sqrt(dx * dx + dy * dy)

def nearby_get(session, lat: float, long: float, exclude_id: str | None = None, rating: bool = False):
    query = select(Places).where(col(Places.latitude).between(lat - 0.449, lat + 0.449), col(Places.longitude).between(long - 0.53, long + 0.53), col(Places.id) != exclude_id)
    if rating:
        query = query.order_by(Places.avg_rating.desc())
    rows = session.exec(query).all()
    res: list[NearbyPLace] = []
    for place in rows:
        nb = NearbyPLace(target=place, distance=km_between(lat, long, place.latitude, place.longitude))
        res.append(nb)
    res.sort(key=lambda c: c.distance)
    return res[:4]


def get_page_place(session: Session, index: str, limit: int | None = None, exclude: str | None = None):
    query = select(Places)
    if exclude:
        query = query.where(Places.id != exclude)
    total = session.exec(select(func.count()).select_from(query.subquery())).one()
    if not limit:
        query = query.offset((index - 1) * 10).limit(10)
    else:
        query = query.offset((index - 1) * limit).limit(limit)
    places = session.exec(query)
    return list(places), int(total)


def get_page_place_A_Z(session: Session, index: str, limit: int | None = None, exclude: str | None = None):
    query = select(Places)
    if exclude:
        query = query.where(Places.id != exclude)
    total = session.exec(select(func.count()).select_from(query.subquery())).one()
    if not limit:
        query = query.order_by(Places.name).offset((index - 1) * 10).limit(10)
    else:
        query = query.order_by(Places.name).offset((index - 1) * limit).limit(limit)
    places = session.exec(query)
    return list(places), int(total)

def get_page_place_rating(session: Session, index: str, limit: int | None = None, exclude: str | None = None):
    query = select(Places)
    if exclude:
        query = query.where(Places.id != exclude)
    total = session.exec(select(func.count()).select_from(query.subquery())).one()
    if not limit:
        query = query.order_by(Places.avg_rating.desc()).offset((index - 1) * 10).limit(10)
    else:
        query = query.order_by(Places.avg_rating.desc()).offset((index - 1) * limit).limit(limit)
    places = session.exec(query)
    return list(places), int(total)

TrendingPeriod = Literal["week", "month", "year"]

PERIOD_DAYS: dict[str, int] = {"week": 7, "month": 30, "year": 365}

def get_page_place_trending(session: Session, index: str, limit: int | None = None, exclude: str | None = None, period: TrendingPeriod | None = None):
    today = date.today()
    visit_date = Trip.start_date + (TripActivity.day_number - 1)
    condition = [
        TripActivity.is_done == True,
        visit_date <= today
    ]
    if period:
        condition.append(visit_date >= today - timedelta(days=PERIOD_DAYS[period]))
    visited = (
        select(
            TripActivity.place_id.label("place_id"),
            func.count(func.distinct(TripMember.user_id)).label("visited_count"),
        )
        .select_from(TripActivity)
        .join(Trip, Trip.id == TripActivity.trip_id)
        .join(TripMember, TripMember.trip_id == Trip.id)
        .where(*condition)
        .group_by(TripActivity.place_id)
        .subquery()
    )
    visited_count = func.coalesce(visited.c.visited_count, 0)
    query = (
        select(Places, visited_count.label("visited_count"))
        .outerjoin(visited, visited.c.place_id == Places.id)
        .where(Places.id != exclude)
        .order_by(
            visited_count.desc(),
            Places.avg_rating.desc().nulls_last(),
            Places.name,
            Places.id,

        )
    )
    total = session.exec(select(func.count()).select_from(query.subquery())).one()
    if not limit:
        rows = session.exec(query.offset((index - 1) * 10).limit(10)).all()
    else:
        rows = session.exec(query.offset((index - 1) * limit).limit(limit)).all()
    place = [place for place, _count in rows]
    return place, int(total)
    # query = select(Places) #.offset((index - 1) * 10).limit(10)
    # places = session.exec(query)

# def get_trips_place(session: Session, id: str):
#     # place = session.exec(select(Places).where(Places.id == id))
#     query = select(Trip).where(Trip.destination_city_id == select(Places).where(Places.id == id).subquery().city_id)
#     data = session.exec(query)
#     return list(data)


def place_del(session: Session, id: str):
    query = select(Places).where(Places.id == id)
    place = session.exec(query).first()
    session.delete(place)
    return place

# def place_update(session: Session, id: str, avg_rating: int, review_count: int):
#     place = session.get(Places, id)
#     if place is None:
#         raise HTTPException(status_code=404, detail="not found")
#     if review_count == 1:
#         place.review_count = place.review_count + 1
#     if avg_rating == 1:
#         res = session.exec(select(func.avg(reviews.rating))).one()
#         place.avg_rating = int(res)
#     session.add(place)
#     session.commit()
#     session.refresh(place)
#     return place


# def get_city_places(session: Session, name: str, city_id: str, offset: int = 1, tags: list[str] = []):
#     tags_b = cast(Places.tags, JSONB)
#     query = select(Places).where(and_(Places.city_id == city_id, Places.name.ilike(f"%{name}%"), tags_b.contains(tags))).offset((offset - 1) * 10).limit(10)
#     total = int(session.exec(select(func.count()).select_from(select(Places).where(and_(Places.city_id == city_id, Places.name.ilike(f"%{name}%"), tags_b.contains(tags))).subquery())).one())
#     results = session.exec(query).all()
#     return results, total

def get_city_places(session: Session, city_id: str, name: str | None = None, offset: int = 1, tags: list[str] | None = None):
    base = select(Places).where(Places.city_id == city_id)
    if name:
        base = base.where(Places.name.icontains(name, autoescape=True))
    if tags:
        base = base.where(cast(Places.tags, JSONB).contains(tags))

    total = int(session.exec(select(func.count()).select_from(base.subquery())).one())
    results = session.exec(base.order_by(Places.name, Places.id).offset((offset - 1) * 10).limit(10)).all()
    return results, total
