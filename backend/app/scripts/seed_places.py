import json
from pathlib import Path

from sqlmodel import Session, select

from app.database.db import engine
from app.models import City, Places

DATA = Path(__file__).resolve().parents[2] / "dataset" / "cities_places_seed_data.json"


def seed() -> None:
    cities = json.loads(DATA.read_text(encoding="utf-8"))

    with Session(engine) as session:
        for c in cities:
            city = session.exec(
                select(City).where(City.name == c["name"], City.country == c["country"])
            ).first()

            if city is None:
                city = City(
                    name=c["name"],
                    country=c["country"],
                    category=c["category"],
                    latitude=c["latitude"],
                    longitude=c["longitude"],
                    tags=c["tags"],
                    images=c["images"],
                )
                session.add(city)
                session.flush()

            for p in c.get("places", []):
                if session.exec(
                    select(Places).where(Places.name == p["name"], Places.city_id == city.id)
                ).first():
                    continue

                session.add(
                    Places(
                        city_id=city.id,
                        city=city.name,
                        country=city.country,
                        name=p["name"],
                        latitude=p["latitude"],
                        longitude=p["longitude"],
                        tags=p["tags"],
                        images=p["images"],  # list of {"url": ...}, matches PlaceImage
                        category_scores={p["category"]: 1},
                        top_category=p["category"],
                    )
                )

        session.commit()


if __name__ == "__main__":
    seed()