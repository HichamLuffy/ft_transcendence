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
from app.models.notifications.notifications_model import Notification , NotificationBase, NotificationsPaginated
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


@router.get(
    "/notifications",
    response_model=APIResponse[NotificationsPaginated]
)
def read_notifications(
    session: sessionDeps,
    user: CurrentUser,
    page: Annotated[int, Query(gt=0)] = 1,
):
    page_size = 10
    offset = (page - 1) * page_size

    try:
        notifications, total = crud.get_range_notifications(
            user, session, offset, page_size
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc)
        ) from exc

    return APIResponse(
        data=NotificationsPaginated(
            notifications=notifications,
            total=total
        ),
        message="ok"
    )