from fastapi import FastAPI
from fastapi.responses import JSONResponse
import datetime as dt
import json
from app.utils.api_response import APIResponse
from app.dependencies import sessionDeps

from fastapi import APIRouter, HTTPException, Form, Depends, File, UploadFile, Query, Response
from typing import Annotated, Sequence
from datetime import timedelta
from app.dependencies import CurrentUser
from app.models.notifications.notifications_model import Notification , UpdateNotification
import app.services.notifications.notification_services as crud

router: APIRouter = APIRouter(prefix="/notification", tags=["Notifations"])


@router.post("/notifications/", response_model=None)
def create_notification(
    notification: Notification, 
    session: sessionDeps,
    user: CurrentUser
    ) -> Notification:
    try:
        notif:Notification  =  crud.create_new_notification(notification, session, user)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(data=notif, message="ok")


@router.get("/notifications/", response_model=None)
def read_notifications(
    session: sessionDeps,
    offset: int = 0,
    limit: Annotated[int, Query(le=100)] = 100,
    user: CurrentUser = None
    ) -> list[Notification]:
    notif = crud.get_range_notifications(session, offset, limit)
    return APIResponse(data=notif, message="ok")


@router.get("/notifications/{notification_id}", response_model=None)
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


@router.patch("/notification/{notification_id}", response_model=None) # add response_model=Notification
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
    
@router.delete("/notifications/{notification_id}", response_model=None)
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

