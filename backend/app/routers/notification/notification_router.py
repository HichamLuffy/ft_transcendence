from fastapi import FastAPI
from fastapi.responses import JSONResponse
import datetime as dt
import json

from app.dependencies import sessionDeps

from fastapi import APIRouter, HTTPException, Form, Depends, File, UploadFile, Query, Response
from typing import Annotated, Sequence
from datetime import timedelta
from app.dependencies import CurrentUser
from app.models.notifications.notifications_model import Notification , UpdateNotification
import app.services.notifications.notification_services as crud

router: APIRouter = APIRouter(prefix="/notification", tags=["Notifations"])


@router.post("/notifications/")
def create_notification(
    notification: Notification, 
    session: sessionDeps,
    user: CurrentUser
    ) -> Notification:
    crud.create_new_notification(notification, session, user)
    return {"ok": True}


@router.get("/notifications/")
def read_notifications(
    session: sessionDeps,
    offset: int = 0,
    limit: Annotated[int, Query(le=100)] = 100,
    user: CurrentUser = None
    ) -> list[Notification]:
    notifications = crud.get_range_notifications(session, offset, limit)
    return notifications


@router.get("/notifications/{notification_id}")
def read_notification(
    notification_id: int, 
    session: sessionDeps,
    user: CurrentUser
    ) -> Notification:
    notification:Notification = crud.get_notification_by_id(notification_id, session)
    return notification #todo do


@router.patch("/notification/{notification_id}") # add response_model=Notification
def update_notification(
    notification_id: int, 
    notificatio: UpdateNotification, 
    session: sessionDeps,
    user: CurrentUser
    ):
    notification_db :UpdateNotification = crud.update_notification(notification_id, notificatio, session)
    return notification_db


@router.delete("/notifications/{notification_id}")
def delete_notification(
    notification_id: int, 
    session: sessionDeps,
    user:CurrentUser
    ):
    notification = crud.delete_notification(notification_id, session)
    return {"ok": True}



