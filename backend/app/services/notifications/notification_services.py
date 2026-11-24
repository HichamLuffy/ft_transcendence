from collections import defaultdict

from app.models.notifications.notifications_model import Notification , NotificationType, NotificationBase, NotificationResponse
import datetime as dt

from sqlmodel import  Session, select
import json
from app.models.user import User


from typing import Annotated
from app.dependencies import CurrentUser
from app.services.users import get_user_by_id
from app.services.notifications.notification_publisher import send_publisher_notification ,generate_event

import datetime as dt
from collections import defaultdict
import datetime as dt
from sqlmodel import func

def generate_notification(
	notification: NotificationBase,
	user_id: str
) -> Notification:
	return Notification.model_validate(notification, update={
		"user_id": user_id
	})


# def send_notification(
# 	payload: Notification,
# 	session: Session,
# 	user: CurrentUser,
# ) -> Notification:
# 	return create_new_notification(
# 		notification=payload,
# 		session=session,
# 		user=user,
# 	)




def create_new_notification(
	notification: NotificationBase,
	session: Session,
	user_id: str,
) -> Notification:
	
	try:
		to_add = generate_notification(notification, user_id)
		session.add(to_add)
		session.commit()
		session.refresh(to_add)
		notification_data = NotificationResponse.model_validate(to_add)
		print("===================================================|")
		print(generate_event(notification_data.model_dump(mode="json")))
		print("===================================================|")
		
		send_publisher_notification(generate_event(notification_data.model_dump(mode="json")))
		return to_add
	except Exception:
		pass
	


def sortNotification(items: list) -> list:
	return sorted(
		items,
		key=lambda n: n.created_at.timestamp() if n.created_at else 0,
		reverse=True
	)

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

	cnt_statment = (
		select(func.count())
		.select_from(Notification)
		.where(Notification.user_id == user.id)
	)

	statement = (
		select(Notification)
		.where(Notification.user_id == user.id)
		.offset(offset)
		.limit(limit)
		.order_by(Notification.created_at.desc())
	)
	items: list = sortNotification(list(session.exec(statement).all()))
	total = session.exec(cnt_statment).one()
	return (items, total)

