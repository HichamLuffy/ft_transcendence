import logging
from typing import Iterable
from datetime import date, datetime, timedelta, timezone
from sqlmodel import Session, select, update, func
from app.models.notifications.notifications_model import NotificationBase, NotificationType
import app.services.notifications.notification_services as notif_crud
from app.models.trip_member import TripMember
from app.models.user import UserProfile
from app.models.trip import Trip
from app.models.trip_activities import TripActivity

log = logging.getLogger(__name__)
RATING_WINDOW_DAYS = 7 

def display_name(session: Session, user_id: str) -> str:
    name = session.exec(
        select(UserProfile.full_name).where(UserProfile.user_id == user_id)
    ).first()
    return name or "Someone"


def member_ids(session: Session, trip_id: str, roles: Iterable | None = None) -> list[str]:
    query = select(TripMember.user_id).where(TripMember.trip_id == trip_id)
    if roles:
        query = query.where(TripMember.role.in_(list(roles)))
    return list(session.exec(query).all())


def notify_users(
    session: Session,
    recipient_ids: Iterable[str],
    *,
    title: str,
    body: str,
    type_enum: NotificationType = NotificationType.TRIP,
    reference_id: str | None = None,
    exclude: Iterable[str] = (),
) -> None:
    """Call AFTER your own commit. A failed notification must never fail the trip action."""
    payload = NotificationBase(
        title=title, body=body, type_enum=type_enum, reference_id=reference_id
    )
    for uid in {u for u in recipient_ids if u} - set(exclude):
        try:
            notif_crud.create_new_notification(payload, session, uid)
        except Exception:
            log.exception("could not notify user %s", uid)


def notify_finished_trips(session: Session) -> int:
    today = date.today()

    # trips that ended recently and were not notified yet
    trips = session.exec(
        select(Trip).where(
            Trip.end_date < today,
            Trip.end_date >= today - timedelta(days=RATING_WINDOW_DAYS),
            Trip.rating_notified_at.is_(None),
        )
    ).all()

    sent = 0
    for trip in trips:
        # read what we need BEFORE commit (commit refreshes the objects)
        trip_id = trip.id
        trip_name = trip.name
        city_id = trip.destination_city_id
        city_name = trip.city.name if trip.city else "your destination"

        # mark the trip as notified first, so it can never be sent twice
        claimed = session.exec(
            update(Trip)
            .where(Trip.id == trip_id, Trip.rating_notified_at.is_(None))
            .values(rating_notified_at=datetime.now(timezone.utc))
        )
        session.commit()
        if claimed.rowcount == 0:
            continue  # another worker already took it

        # how many different places the group marked as done
        place_count = session.exec(
            select(func.count(func.distinct(TripActivity.place_id))).where(
                TripActivity.trip_id == trip_id,
                TripActivity.is_done == True,
                TripActivity.place_id.is_not(None),
            )
        ).one()

        body = f'Your trip "{trip_name}" is over. How was {city_name}? Rate the city'
        if place_count:
            body += f" and the {place_count} place{'s' if place_count != 1 else ''} you visited"
        body += "."

        try:
            notify_users(
                session,
                member_ids(session, trip_id),
                title=f"Rate {city_name}",
                body=body,
                type_enum=NotificationType.TRIP,  # use SYSTEM until the enum exists
                reference_id=city_id,                    # the CITY id, so the app opens the city page
            )
            sent += 1
        except Exception:
            session.rollback()
            log.exception("rating notification failed for trip %s", trip_id)
    return sent