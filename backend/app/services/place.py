from sqlmodel import select, SQLModel
from typing import Optional
from app.models.places import Places
from app.models.city import City
from app.dependencies import sessionDeps

class imageItem(SQLModel):
    url: Optional[str] = None
    small_url: Optional[str] = None

class PlacePost(SQLModel):
    # id: str
    name: str
    category: str
    country: str
    latitude: float
    longitude: float
    tags: list[str]
    city: str
    images: list[imageItem]
    cover_photo_url: Optional[str] = None

def create_place(session: sessionDeps, input_place: PlacePost):
    images_collection = [img.model_dump() for img in input_place.images]
    if input_place.cover_photo_url:
        images_collection = [{"url": input_place.cover_photo_url}] + images_collection
    city_selected = session.exec(select(City).where(City.id == input_place.city)).first()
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

def get_places(session: sessionDeps):
    cities = list(session.exec(select(Places)))
    return cities