from sqlmodel import SQLModel
from datetime import date


class VisitedCityRead(SQLModel):
    city_id: str
    name: str | None
    country: str | None
    image_url: str | None
    first_visited_on: date
    trips_count: int

class VisitedCitiesRead(SQLModel):
    total: int
    cities: list[VisitedCityRead]

class VisitedPlaceRead(SQLModel):
    place_id: str
    name: str | None
    city_id: str | None
    city_name: str | None
    image_url: str | None
    tags: list[str] = []
    visited_on: date

class VisitedPlacesRead(SQLModel):
    total: int
    places: list[VisitedPlaceRead]
