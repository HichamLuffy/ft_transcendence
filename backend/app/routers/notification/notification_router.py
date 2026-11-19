import random
import uuid

from fastapi.responses import JSONResponse
import datetime as dt
import json
from app.utils.api_response import APIResponse
from app.dependencies import sessionDeps

from fastapi import APIRouter, HTTPException, Query
from typing import Annotated
from app.dependencies import CurrentUser
from app.models.notifications.notifications_model import Notification , NotificationBase
import app.services.notifications.notification_services as crud
from app.services.notifications.notification_publisher import connect_to_redis, send_publisher_notification
router: APIRouter = APIRouter(prefix="/notifications", tags=["Notification"])
from sqlmodel import SQLModel

@router.post("/", response_model=APIResponse[Notification])
def create_notification(
    notification: NotificationBase, 
    session: sessionDeps,
    user: CurrentUser,
    user_id: str
    ) -> Notification:
    try:
        notif:Notification  =  crud.create_new_notification(notification, session, user_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(data=notif, message="ok")


@router.get("/", response_model=APIResponse[list[Notification]])
def read_notifications(
    session: sessionDeps,
    user: CurrentUser,
    offset: int = 0,
    limit: Annotated[int, Query(le=100)] = 100,
    ):
    notif = crud.get_range_notifications(user, session, offset, limit)
    return APIResponse(data=notif, message="ok")

# 

class NotificationsPaginated(SQLModel):
    notifications: list[Notification]
    total: int
@router.get("/notifications",)
def read_notifications_date(
    session: sessionDeps,
    user: CurrentUser,
    page: Annotated[int, Query(gt=0)] = 1,
    
    ):
    PAGE_SIZE = 100
    offset = (page - 1) * PAGE_SIZE
    items, total = crud.get_range_notifications(user, session, offset, PAGE_SIZE)
    print("=======================================")
    print("🔔 REDIS NOTIFICATION RECEIVED")
    # print(items)
    # notify = crud.group_notifications_by_date(items=items)
    
    return APIResponse(data=NotificationsPaginated(notifications=items, total=total), message="ok")


@router.get("/{notification_id}",  response_model=APIResponse[Notification])
def read_notification(
    notification_id: str, 
    session: sessionDeps,
    user: CurrentUser
    ):
    try:
        notif:Notification = crud.get_notification_by_id(notification_id, session, user.id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(data=notif, message="ok")




# @router.patch("/{notification_id}", response_model=APIResponse[Notification])
# def update_notification(
#     notification_id: str, 
#     notification: UpdateNotification, 
#     session: sessionDeps,
#     user: CurrentUser
#     ):
#     try:
#         notification_db :UpdateNotification = crud.update_notification(notification_id, notification, session, user.id)
#     except ValueError as e:
#         raise HTTPException(status_code=400, detail=str(e))
#     return APIResponse(data=notification_db, message="ok")
    
@router.delete("/{notification_id}", response_model=APIResponse[Notification])
def delete_notification(
    notification_id: str, 
    session: sessionDeps,
    user:CurrentUser
    ):
    try:
        notification = crud.delete_notification(notification_id, session, user.id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(data=notification, message="ok")

@router.get("/redis/notification", openapi_extra={"public": True})
def test_redis_notification():
    event_id = f"evt_{uuid.uuid4()}"

    event = {
        "event": "notification.created.v1",
        "event_id": event_id,
        "data": {
            "Type": "Notification",
            "data": {
                "id": event_id,
                "user_id": "9gemAab",
                "type_enum": "SYSTEM",
                "title": "New friend request",
                "body": "John sent you a friend request :-)",
                "reference_id": "9gemAab",
                "is_read": False,
                "is_seen": False
            }
        }
    }

    send_publisher_notification(event)
    return "success"

