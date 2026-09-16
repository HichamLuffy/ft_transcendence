from sqlmodel import Session, select, SQLModel
from typing import Optional
from app.models.places import Places
from sqlalchemy.exc import IntegrityError

class imageItem(SQLModel):
    url: Optional[str] = None
    small_url: Optional[str] = None

class PlacePost(SQLModel):
    id: str
    name: str
    category: str
    country: str
    latitude: float
    longitude: float
    tags: list[str]
    city: str
    images: list[imageItem]
    cover_photo_url: Optional[str] = None

def create_place(session: Session, input_place: PlacePost):
    images_collection = [img.model_dump() for img in input_place.images]
    if input_place.cover_photo_url:
        images_collection = [{"url": input_place.cover_photo_url}] + images_collection
    new_place = Places(name=input_place.name, category=input_place.category, country=input_place.country, latitude=input_place.latitude, longitude=input_place.longitude, tags=input_place.tags, city=input_place.city, images=images_collection)
    session.add(new_place)
    try:
        session.commit()
    except IntegrityError:
        session.rollback()
        raise ValueError("Place already exists")
    session.refresh(new_place)
    return new_place
def fetch_place_by_id(session: Session, ident: str):
    place = session.exec(select(Places).where(Places.id == ident)).first()
    return place