from app.models.notifications.notifications_model import Notification , NotificationType,  UpdateNotification

import datetime as dt

from sqlmodel import  Session, select



from typing import Annotated, Sequence
from datetime import timedelta
from app.dependencies import CurrentUser
from app.services.users import get_user_by_id

import datetime as dt

class GenerateNotification:
    @staticmethod
    def generate_message_notification(
        self,
        title: str,
        body: str,
        user_id: int,
        is_read: bool = False,
        is_seen: bool = False,
        type_enum: NotificationType = ...,
        reference_id: int | None = None,
        create_at: dt.datetime | None = None,
        update_at: dt.datetime | None = None,
    ) -> Notification:
        return Notification(
            title=title,
            body=body,
            user_id=user_id,
            is_read=is_read,
            is_seen=is_seen,
            type_enum=type_enum,
            reference_id=reference_id,
            create_at=create_at or dt.datetime.now(dt.timezone.utc),
            update_at=update_at,
        )

class NotificationService:

    @staticmethod
    def send_notification(
        payload: Notification,
        session: Session,
        user: CurrentUser,
    ) -> Notification:
        return create_new_notification(
            notification=payload,
            session=session,
            user=user,
        )

    
def create_new_notification(
    notification: Notification,
    session: Session,
    user: CurrentUser,
) -> Notification:
    if notification.is_read:
        raise ValueError("A new notification cannot be marked as read.")

    if notification.is_seen:
        raise ValueError("A new notification cannot be marked as seen.")

    # Add authorization/business validation here.
    # Example: verify that user may notify notification.user_id.

    try:
        session.add(notification)
        session.commit()
        session.refresh(notification)
        return notification
    except Exception:
        session.rollback()
        raise

#TODO the return of create boolean or what



def get_notification_by_id(
    notification_id: int,
    session: Session,
    user_id: int,
) -> Notification:
    notification = session.get(Notification, notification_id)

    if (notification is None or notification.user_id != user_id):
        raise ValueError("Notification not found")

    return (notification)



def get_range_notifications(
    session: Session,
    offset: int = 0,
    limit: int = 20,
) -> list[Notification]:
    if (offset < 0):
        raise ValueError("Offset cannot be negative.")

    if (limit < 1 or limit > 100):
        raise ValueError("Limit must be between 1 and 100.")

    statement = (
        select(Notification)
        .offset(offset)
        .limit(limit)
    )

    return (list(session.exec(statement).all()))



def update_notification(
    notification_id: int,
    notification_data: UpdateNotification,
    session: Session,
    user_id: int,
) -> Notification:
    notification_db = session.get(Notification, notification_id)

    if (
        notification_db is None
        or notification_db.user_id != user_id
):
        raise ValueError("Notification not found")

    if (notification_data.is_read is True):
        notification_db.is_read = True

    if notification_data.is_seen is True:
        notification_db.is_seen = True

    try:
        session.add(notification_db)
        session.commit()
        session.refresh(notification_db)
        return notification_db
    except Exception:
        session.rollback()
        raise
#TODO the return of create boolean or what



def delete_notification(
    notification_id: int,
    session: Session,
    user_id: int,
) -> Notification:
    notification = session.get(Notification, notification_id)

    if (notification is None or notification.user_id != user_id):
        raise ValueError("Notification not found")

    try:
        session.delete(notification)
        session.commit()
        return notification
    except Exception:
        session.rollback()
        raise
#TODO the return of create boolean or what


def get_user_by_notification_id(notification_id: int, session: Session):
    pass
def is_valide_user_id(user_id: int, session: Session):
    user = get_user_by_id(session, user_id)
    if not user:
        raise ValueError("user :-) not found")
    return user
