from app.models.notifications.notifications_model import Notification , NotificationType, NotificationBase,  UpdateNotification

import datetime as dt

from sqlmodel import  Session, select

from app.models.user import User


from typing import Annotated
from app.dependencies import CurrentUser
from app.services.users import get_user_by_id

import datetime as dt


def generate_notification(
    notification: NotificationBase,
    user_id: str
) -> Notification:
    return Notification.model_validate(notification, update={
        "user_id": user_id
    })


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
    notification: NotificationBase,
    session: Session,
    user_id: str,
) -> Notification:
    # if notification.is_read:
    #     raise ValueError("A new notification cannot be marked as read.")

    # if notification.is_seen:
    #     raise ValueError("A new notification cannot be marked as seen.")

    # #:TODO:  validation here.
   

    try:
        to_add = generate_notification(notification, user_id)
        session.add(to_add)
        session.commit()
        session.refresh(to_add)
        return to_add
    except Exception:
        session.rollback()
        raise ValueError("Error creating a notification")
    

#TODO the return of create boolean or what



def get_notification_by_id(
    notification_id: str,
    session: Session,
    user_id: str,
) -> Notification:
    notification = session.get(Notification, notification_id)

    if (notification is None or notification.user_id != user_id):
        raise ValueError("Notification not found")

    return (notification)



def get_range_notifications(
    user: User,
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
        .where(Notification.user_id == user.id)
        .offset(offset)
        .limit(limit)
    )

    return (list(session.exec(statement).all()))



def update_notification(
    notification_id: str,
    notification_data: UpdateNotification,
    session: Session,
    user_id: str,
) -> UpdateNotification:
    notification_db:Notification = session.get(Notification, notification_id)

    if (
        notification_db is None
        or notification_db.user_id != user_id
):
        raise ValueError("Notification not found")

    if (notification_data.is_read is True and notification_db.is_read == False):
        notification_db.is_read = True
        notification_db.updated_at =dt.datetime.now(dt.timezone.utc);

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
    notification_id: str,
    session: Session,
    user_id: str,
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
