
import json

from sqlmodel import Session, select, func

from app.models.notifications.notifications_model import (
    ChannelType,
    Notification,
    NotificationBase,
    NotificationResponse,
)
from app.models.user import User
from app.services.notifications.notification_publisher import (
    send_publisher_notification,
    generate_event,
)


def generate_notification(
    notification: NotificationBase,
    user_id: str,
) -> Notification:
    return Notification.model_validate(
        notification,
        update={"user_id": user_id},
    )


def create_new_notification(
    notification: NotificationBase,
    session: Session,
    user_id: str,
) -> Notification:
    new_notification = generate_notification(notification, user_id)

    try:
        session.add(new_notification)
        session.commit()
        session.refresh(new_notification)

    except Exception:
        session.rollback()
        raise

    notification_data = NotificationResponse.model_validate(new_notification)

    send_publisher_notification(
        generate_event(notification_data.model_dump(mode="json"), ChannelType.NOTIFICATION)
    )

    return new_notification


def get_range_notifications(
    user: User,
    session: Session,
    offset: int = 0,
    limit: int = 20,
) -> tuple[list[Notification], int]:

    if offset < 0:
        raise ValueError("Offset cannot be negative.")

    if not 1 <= limit <= 100:
        raise ValueError("Limit must be between 1 and 100.")

    count_statement = (
        select(func.count())
        .select_from(Notification)
        .where(Notification.user_id == user.id)
    )

    notifications_statement = (
        select(Notification)
        .where(Notification.user_id == user.id)
        .order_by(Notification.created_at.desc())
        .offset(offset)
        .limit(limit)
    )

    notifications = list(session.exec(notifications_statement).all())
    total = session.exec(count_statement).one()

    return notifications, total


