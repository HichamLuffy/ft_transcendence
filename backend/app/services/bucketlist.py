from sqlalchemy.exc import IntegrityError
from sqlmodel import Session, select, func
from app.models.bucketlist import BucketlistPlace, BucketlistCity, BucketlistIds
from app.models.places import Places
from app.models.city import City

def add_bl_place(session, user_id, place_id):
    test = session.get(BucketlistPlace, (user_id, place_id))
    if test:
        return test
    session.add(BucketlistPlace(user_id=user_id, place_id=place_id))
    session.commit()


def add_bl_city(session, user_id, city_id):
    test = session.get(BucketlistCity, (user_id, city_id))
    if test:
        return test
    session.add(BucketlistCity(user_id=user_id, city_id=city_id))
    session.commit()



def remove_bl_place(session, user_id, place_id):
    place = session.get(BucketlistPlace, (user_id, place_id))
    if not place:
        raise ValueError("not found")
    session.delete(place)
    session.commit()



def remove_bl_city(session, user_id, city_id):
    city = session.get(BucketlistCity, (user_id, city_id))
    if not city:
        raise ValueError("not found")
    session.delete(city)
    session.commit()

def get_bl_entries_ids(session: Session, user_id: str) -> BucketlistIds:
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