from datetime import date, timedelta
from sqlmodel import Session, select, func, col
from collections import Counter
from calendar import month_name
from app.models.city import City
from app.models.places import Places
from app.models.trip import Trip
from app.models.trip_activities import TripActivity
from app.models.trip_member import TripMember
from app.models.visits import *



def _first_image(images) -> str | None:
    for item in images or []:
        if isinstance(item, str):
            return item
        if isinstance(item, dict):
            url = item.get("url") or item.get("small_url")
            if url:
                return url
    return None


def get_visited_cities(session: Session, user_id: str, viewer_id: str) -> VisitedCitiesRead:
    query = (
        select(Trip.destination_city_id, func.min(Trip.start_date), func.count(Trip.id))
        .select_from(TripMember)
        .join(Trip, Trip.id == TripMember.trip_id)
        .where(TripMember.user_id == user_id, Trip.start_date <= date.today())
        .group_by(Trip.destination_city_id)
    )
    if viewer_id != user_id:
        query = query.where(Trip.is_public == True)

    rows = session.exec(query).all()
    if not rows:
        return VisitedCitiesRead(total=0, cities=[])

    cities = {
        c.id: c
        for c in session.exec(select(City).where(col(City.id).in_([r[0] for r in rows]))).all()
    }
    result = [
        VisitedCityRead(
            city_id=city_id,
            name=cities[city_id].name,
            country=cities[city_id].country,
            image_url=_first_image(cities[city_id].images),
            first_visited_on=first,
            avg_rating=cities[city_id].avg_rating,
            trips_count=n,
        )
        for city_id, first, n in rows
        if city_id in cities
    ]
    result.sort(key=lambda c: c.first_visited_on, reverse=True)
    return VisitedCitiesRead(total=len(result), cities=result)


def get_visited_places(session: Session, user_id: str, viewer_id: str) -> VisitedPlacesRead:
    query = (
        select(Places, Trip.start_date, TripActivity.day_number)
        .select_from(TripMember)
        .join(Trip, Trip.id == TripMember.trip_id)
        .join(TripActivity, TripActivity.trip_id == Trip.id)
        .join(Places, Places.id == TripActivity.place_id)
        .where(
            TripMember.user_id == user_id,
            TripActivity.is_done == True,
            Trip.start_date <= date.today(),
        )
    )
    if viewer_id != user_id:
        query = query.where(Trip.is_public == True)

    visited: dict[str, VisitedPlaceRead] = {}
    for place, trip_start, day_number in session.exec(query).all():
        on = trip_start + timedelta(days=day_number - 1)
        current = visited.get(place.id)
        if current is None or on < current.visited_on:
            visited[place.id] = VisitedPlaceRead(
                place_id=place.id,
                name=place.name,
                city_id=place.city_id,
                city_name=place.city,
                image_url=_first_image(place.images),
                tags=place.tags or [],
                visited_on=on,
                avg_rating=place.avg_rating,
            )

    places = sorted(visited.values(), key=lambda p: p.visited_on, reverse=True)
    return VisitedPlacesRead(total=len(places), places=places)


def get_city_best_time(session: Session, city_id: str,) -> CityBestTimeRead:
    if session.get(City, city_id) is None:
        raise ValueError("City not found")

    query = (
        select(Trip.start_date)
        .where(Trip.destination_city_id == city_id)
    )

    start_dates = session.exec(query).all()

    month_counts = Counter(
        trip_date.month for trip_date in start_dates
    )

    best_months = sorted(
        month_counts.items(),
        key=lambda item: (-item[1], item[0]),
    )[:2]

    return CityBestTimeRead(
        city_id=city_id,
        total_trips=len(start_dates),
        best_months=[
            BestTimeMonth(
                month=month,
                month_name=month_name[month],
                trips_count=count,
            )
            for month, count in best_months
        ],
    )