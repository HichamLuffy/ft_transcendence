from app.dependencies import sessionDeps
from sqlmodel import select
from app.models.city import City

def get_city_by_id(ident: str, session: sessionDeps):
    city_got = session.exec(select(City).where(ident == City.id)).first()
    return city_got