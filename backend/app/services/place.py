from sqlmodel import Session
from app.models.places import Places

def create_place(session: Session, name: str, latitude: float, longitude: float, category_id: str = None, country_id: str = None):
    new_place = Places(name=name, category_id=category_id, country_id=country_id, longitude=longitude, latitude=latitude)
    session.add(new_place)
    session.commit()
    session.refresh()
    return new_place