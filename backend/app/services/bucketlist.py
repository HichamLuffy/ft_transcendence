from sqlalchemy.exc import IntegrityError
from sqlmodel import Session, select, func
from app.models.bucketlist import BucketlistPlace, BucketlistCity, BucketlistIds, BucketlistRead
from app.models.places import Places
from app.models.city import City
from app.models.user import User
from datetime import datetime, timezone

def add_bl_place(session, user_id, place_id):
    if not user_id or not place_id:
        raise ValueError("provide exactly one of place_id or city_id / place_id is required")
    test = session.get(User, user_id)
    if not test:
        raise ValueError("User Not Found")
    test = session.get(Places, place_id)
    if not test:
        raise ValueError("Place Not Found")
    test = session.get(BucketlistPlace, (user_id, place_id))
    if test:
        return BucketlistRead(place_id=place_id, created_at=test.created_at)
    results = BucketlistPlace(user_id=user_id, place_id=place_id)
    session.add(results)
    try:
        session.commit()
    except IntegrityError:
        session.rollback()
        return BucketlistRead(place_id=place_id, created_at=datetime.now(timezone.utc))
    session.refresh(results)
    return BucketlistRead(place_id=place_id, created_at=results.created_at)


def add_bl_city(session, user_id, city_id):
    if not user_id or not city_id:
        raise ValueError("provide exactly one of place_id or city_id / place_id is required")
    test = session.get(User, user_id)
    if not test:
        raise ValueError("User Not Found")
    test = session.get(City, city_id)
    if not test:
        raise ValueError("City Not Found")
    test = session.get(BucketlistCity, (user_id, city_id))
    if test:
        return BucketlistRead(city_id=city_id, created_at=test.created_at)
    results = BucketlistCity(user_id=user_id, city_id=city_id)
    session.add(results)
    try:
        session.commit()
    except IntegrityError:
        session.rollback()
        return BucketlistRead(city_id=city_id, created_at=datetime.now(timezone.utc))
    session.refresh(results)
    return BucketlistRead(city_id=city_id, created_at=results.created_at)



def remove_bl_place(session, user_id, place_id):
    place = session.get(BucketlistPlace, (user_id, place_id))
    if not place:
        return BucketlistRead(place_id=place_id, created_at=datetime.now(timezone.utc))
    created_at = place.created_at
    session.delete(place)
    session.commit()
    return BucketlistRead(place_id=place_id, created_at=created_at)



def remove_bl_city(session, user_id, city_id):
    city = session.get(BucketlistCity, (user_id, city_id))
    if not city:
        return BucketlistRead(city_id=city_id, created_at=datetime.now(timezone.utc))
    created_at = city.created_at
    session.delete(city)
    session.commit()
    return BucketlistRead(city_id=city_id, created_at=created_at)

def get_bl_entries_ids(session: Session, user_id: str):
    places = session.exec(select(BucketlistPlace.place_id).where(BucketlistPlace.user_id == user_id)).all()
    cities = session.exec(select(BucketlistCity.city_id).where(BucketlistCity.user_id == user_id)).all()
    return BucketlistIds(place_ids=list(places), city_ids=list(cities))


def get_places_page(session: Session, user_id: str, index: int = 1):
    base = select(Places).join(BucketlistPlace, BucketlistPlace.place_id == Places.id).where(BucketlistPlace.user_id == user_id)
    total = int(session.exec(select(func.count()).select_from(base.subquery())).one())
    rows = session.exec(base.order_by(BucketlistPlace.created_at.desc(), Places.id).offset((index - 1) * 10).limit(10)).all()
    return list(rows), total


def get_cities_page(session: Session, user_id: str, index: int = 1):
    base = select(City).join(BucketlistCity, BucketlistCity.city_id == City.id).where(BucketlistCity.user_id == user_id)
    total = int(session.exec(select(func.count()).select_from(base.subquery())).one())
    rows = session.exec(base.order_by(BucketlistCity.created_at.desc(), City.id).offset((index - 1) * 10).limit(10)).all()
    return list(rows), total