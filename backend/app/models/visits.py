from sqlmodel import SQLModel, Field
from datetime import date


class VisitedCityRead(SQLModel):
    city_id: str
    name: str | None
    country: str | None
    image_url: str | None
    first_visited_on: date
    avg_rating: float | None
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
    avg_rating: float | None
    visited_on: date

class VisitedPlacesRead(SQLModel):
    total: int
    places: list[VisitedPlaceRead]


class BestTimeMonth(SQLModel):
    month: int
    month_name: str
    trips_count: int


class CityBestTimeRead(SQLModel):
    city_id: str
    total_trips: int
    best_months: list[BestTimeMonth] = Field(
        default_factory=list
    )