"""
backend.app.services.trips.trip_activity
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Handles daily itineraries, timeline events, and individual activity execution
schedules for trips on the Waypoint platform (ft_transcendence).

Exposes operations for:
- Managing activity lifecycles (CRUD).
- Tracking activity states (e.g., marking timeline events as done).
"""

from sqlmodel import Session, select
from app.models.trip import Trip
from app.models.user import User
from datetime import date, timedelta, time
from app.models.trip_activities import TripActivityCreate, TripActivity, TripActivityRead, TripActivityUpdate
from app.models.places import Places
from app.models.user import UserProfile
from app.models.places import Places
from app.services.trips.trip_service import *
from .trip_notifications import display_name, member_ids, notify_users
from app.models.notifications.notifications_model import NotificationType


MIN_ACTIVITY_GAP_MINUTES = 60


def _to_minutes(t: time) -> int:
    return t.hour * 60 + t.minute


def ensure_no_time_conflict(
    session: Session,
    trip_id: str,
    day_number: int,
    new_time: time,
    exclude_activity_id: str | None = None,
) -> None:
    query = select(TripActivity).where(
        TripActivity.trip_id == trip_id,
        TripActivity.day_number == day_number,
    )
    if exclude_activity_id is not None:
        query = query.where(TripActivity.id != exclude_activity_id)

    for other in session.exec(query).all():
        if abs(_to_minutes(other.time) - _to_minutes(new_time)) < MIN_ACTIVITY_GAP_MINUTES:
            raise ValueError(
                f'"{other.title}" is already planned at {other.time.strftime("%H:%M")}. '
                "Activities must be at least 1 hour apart"
            )

def create_trip_activity(session: Session, user_id: str, trip_id: str, activity: TripActivityCreate) -> TripActivityCreate:
    member = require_permission(session, trip_id, user_id, "activity:managment")
    # if activity.place_id and activity.place_name:
    #     raise ValueError("provide either place_id or place_name, not both")
    if activity.place_id:
        place = session.get(Places, activity.place_id)
        if place is None:
            raise ValueError("place not found")
        trip = get_trip_by_id(session, trip_id, user_id)
        if place.city_id and place.city_id != trip.destination_city_id:
            raise ValueError("place is not in this trip's destination city")
    ensure_no_time_conflict(session, trip_id, activity.day_number, activity.time)
    new_activity = TripActivity.model_validate(
        activity,
        update={
            "trip_id": trip_id,
            "suggested_by_id": member.user_id,
        },
    )
    session.add(new_activity)
    session.commit()
    session.refresh(new_activity)
    user: User = session.get(User, member.user_id)

    result = TripActivityRead(
        **new_activity.model_dump(),
        suggested_by_full_name=user.profile.full_name,
        suggested_by_image_url=user.profile.image_url,
    )
    trip = session.get(Trip, trip_id)
    # !TODO
    # notify_users(
    #     session, member_ids(session, trip_id),
    #     exclude=[user_id],
    #     title="New activity",
    #     body=f'{display_name(session, user_id)} added "{activity.title}" to "{trip.name}"',
    #     type_enum=NotificationType.PlaceRate
    #     reference_id=activity.place_id,
    # )
    return result

def get_trip_activities(session: Session, user_id: str, trip_id: str, day: int | None = None) -> list[TripActivityRead]:
    trip = session.get(Trip, trip_id)
    if trip is None:
        raise ValueError("trip not found")
    if not can_view_trip(session, trip, user_id):
        raise ValueError("you are not a member of this trip")

    query = (
        select(TripActivity, UserProfile)
        .join(
            UserProfile,
            UserProfile.user_id == TripActivity.suggested_by_id
        )
        .where(
            TripActivity.trip_id == trip_id
        )
    )

    if day is not None:
        query = query.where(
            TripActivity.day_number == day
        )

    rows = session.exec(query).all()

    result = []

    for activity, profile in rows:
        result.append(
            TripActivityRead(
                id=activity.id,
                trip_id=activity.trip_id,
                day_number=activity.day_number,
                time=activity.time,
                title=activity.title,
                description=activity.description,
                category=activity.category,
                tags=activity.tags,
                place_id=activity.place_id,
                place_name=activity.place_name,
                created_at=activity.created_at,
                suggested_by_id=activity.suggested_by_id,
                suggested_by_full_name=profile.full_name,
                suggested_by_image_url=profile.image_url,
                is_done=activity.is_done,
            )
        )

    return result

def get_activity_by_id(session: Session, trip_id: str, activitie_id: str) -> TripActivity:
    query = select(TripActivity).where(
        TripActivity.trip_id == trip_id,
        TripActivity.id == activitie_id
    )
    activitie = session.exec(query).first()
    if activitie is None:
        raise ValueError("activity not found")
    return activitie

def delete_trip_activity(session: Session, user_id: str, trip_id: str, activity_id: str):
    require_permission(session, trip_id, user_id, "activity:managment")
    activity: TripActivity = get_activity_by_id(session, trip_id, activity_id)
    session.delete(activity)
    session.commit()

def update_trip_activity(session: Session, user_id: str, trip_id: str, activity_id: str, activity: TripActivityUpdate) -> TripActivityRead:
    require_permission(session, trip_id, user_id, "activity:managment")
    current_activity = get_activity_by_id(session, trip_id, activity_id)

    update_data = activity.model_dump(exclude_unset=True)
    if "day_number" in update_data or "time" in update_data:
        ensure_no_time_conflict(
            session,
            trip_id,
            update_data.get("day_number", current_activity.day_number),
            update_data.get("time", current_activity.time),
            exclude_activity_id=current_activity.id,
        )
    for field, value in update_data.items():
        setattr(current_activity, field, value)

    session.add(current_activity)
    session.commit()
    session.refresh(current_activity)

    user: User = session.get(User, current_activity.suggested_by_id)
    return TripActivityRead(
        **current_activity.model_dump(),
        suggested_by_full_name=user.profile.full_name,
        suggested_by_image_url=user.profile.image_url,
    )

def _activity_to_read(activity: TripActivity) -> TripActivityRead:
    profile = activity.suggested_by.profile
    return TripActivityRead(
        **activity.model_dump(),
        suggested_by_full_name=profile.full_name,
        suggested_by_image_url=profile.image_url,
    )

def set_activity_done(session: Session, user_id: str, trip_id: str, activity_id: str, is_done: bool) -> TripActivityRead:
    require_permission(session, trip_id, user_id, "activity:managment")
    trip = get_trip_by_id(session, trip_id, user_id)

    activity = get_activity_by_id(session, trip_id, activity_id)
    activity_day = trip.start_date + timedelta(days=activity.day_number - 1)
    if is_done and activity_day > date.today():
        raise ValueError("you can't mark an activity as done before its day")
    just_completed = is_done and not activity.is_done
    activity.is_done = is_done
    session.add(activity)
    session.commit()
    session.refresh(activity)
    place_label = activity.place_name
    if activity.place_id:
        place = session.get(Places, activity.place_id)
        if place is not None:
            place_label = place.name or activity.place_name

    if just_completed and place_label:
        notify_users(
            session, member_ids(session, trip_id),
            title="How was it?",
            body=f'"{activity.title}" is done. Rate {place_label} and tell others what you thought',
            reference_id=trip_id,
        )
    return _activity_to_read(activity)
