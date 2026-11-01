import logging
from typing import Iterable
from sqlmodel import Session, select
from app.models.notifications.notifications_model import NotificationBase, NotificationType
import app.services.notifications.notification_services as notif_crud
from app.models.trip_member import TripMember
from app.models.user import UserProfile

log = logging.getLogger(__name__)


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