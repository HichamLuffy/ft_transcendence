from sqlmodel import Session
from app.models.places import Places

def create_place(session: Session, name: str, category_id: str = None, country_id: str = None, latitude: float, longitude: float):
    new_place = Places(name=name, category_id=category_id, country_id=country_id, longitude=longitude, latitude=latitude)
    session.add(new_place)
    session.commit()
    session.refresh()
    return new_place