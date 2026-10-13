from sqlmodel import select, SQLModel, func, col
from typing import Optional
from app.models.places import Places, PlacePost
from app.models.city import City
from app.dependencies import sessionDeps
from app.models.trip_activities import ActivityCategory
from app.services.top_category import top_category
import math
from sqlalchemy import and_ 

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

def create_place(session: sessionDeps, input_place: PlacePost):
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

def fetch_place_by_id(session: sessionDeps, ident: str):
    place = session.exec(select(Places).where(Places.id == ident)).first()
    return place

def get_places(session: sessionDeps, offset: int = 0, limit: int = 10):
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

def get_data_query(session: sessionDeps, name: str | None = None, offset: int | None = None, limit: int | None = None):
    result = select(Places)
    if name:
        result = result.where(Places.name == name)
    if offset:
        result = result.offset(offset)
    if limit:
        result = result.limit(limit)
    # total = session.exec(select(func.count()).select_from(result.subquery())).one()
    result = session.exec(result)
    result = list(result)
    # result.append(int(total))
    # result.append(math.ceil(total / limit))
    return result

# /nearby/?lat=&long

def nearby_get(session: sessionDeps, lat: float | None, long: float | None):
    dlat = col(Places.latitude) - lat
    dlon = col(Places.longitude) - long
    results = select(Places).where(and_(abs(col(Places.latitude) - lat) < 1, abs(col(Places.longitude) - long) < 1)).order_by(dlat * dlat + dlon * dlon).limit(4)
    results = list(session.exec(results))
    return results