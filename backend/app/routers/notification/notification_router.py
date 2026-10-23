from fastapi.responses import JSONResponse
import datetime as dt
import json
from app.utils.api_response import APIResponse
from app.dependencies import sessionDeps

from fastapi import APIRouter, HTTPException, Form, Depends, File, UploadFile, Query, Response
from typing import Annotated
from app.dependencies import CurrentUser
from app.models.notifications.notifications_model import Notification , UpdateNotification, NotificationBase
import app.services.notifications.notification_services as crud

router: APIRouter = APIRouter(prefix="/notifications", tags=["Notifations"])


@router.post("/", response_model=APIResponse[Notification])
def create_notification(
    notification: NotificationBase, 
    session: sessionDeps,
    user: CurrentUser
    ) -> Notification:
    try:
        notif:Notification  =  crud.create_new_notification(notification, session, user)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(data=notif, message="ok")


@router.get("/", response_model=None)
def read_notifications(
    session: sessionDeps,
    user: CurrentUser,
    offset: int = 0,
    limit: Annotated[int, Query(le=100)] = 100,
    ) -> list[Notification]:
    notif = crud.get_range_notifications(session, offset, limit)
    return APIResponse(data=notif, message="ok")


@router.get("/{notification_id}", response_model=None)
def read_notification(
    notification_id: int, 
    session: sessionDeps,
    user: CurrentUser
    ) -> Notification:
    try:
        notif:Notification = crud.get_notification_by_id(notification_id, session)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(data=notif, message="ok")


@router.patch("/{notification_id}", response_model=APIResponse[None]) # add response_model=Notification
def update_notification(
    notification_id: int, 
    notificatio: UpdateNotification, 
    session: sessionDeps,
    user: CurrentUser
    ):
    try:
        notification_db :UpdateNotification = crud.update_notification(notification_id, notificatio, session)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(data=notification_db, message="ok")
    
@router.delete("/{notification_id}", response_model=None)
def delete_notification(
    notification_id: int, 
    session: sessionDeps,
    user:CurrentUser
    ):
    try:
        notification = crud.delete_notification(notification_id, session)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(data=notification, message="ok")

