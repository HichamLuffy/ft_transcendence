from fastapi import FastAPI
from fastapi.responses import JSONResponse
import datetime as dt
import json
from sqlmodel import Field, Session, SQLModel, create_engine, select
from fastapi import Depends, FastAPI, HTTPException, Query
from sqlalchemy import Column, Integer, String, create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from sqlalchemy.ext.declarative import declarative_base
from app.dependencies import sessionDeps

from fastapi import APIRouter, HTTPException, Form, Depends, File, UploadFile, Query, Response
from typing import Annotated, Sequence
from datetime import timedelta
from app.models.notifications.notifications_model import Notification


router:APIRouter = APIRouter(prefix="/notification", tags=["Notifations"])


@router.post("/notifications/")
def create_notification(
    notification: Notification, 
    session: sessionDeps) -> Notification:
    session.add(notification)
    session.commit()
    session.refresh(notification)
    # create_new_notification(notification, session)
    return {"ok": True}



@router.get("/notifications/")
def read_notifications(
    session: sessionDeps,
    offset: int = 0,
    limit: Annotated[int, Query(le=100)] = 100,
) -> list[Notification]:
    notifications = session.exec(select(Notification).offset(offset).limit(limit)).all()
    return notifications


@router.get("/notifications/{notification_id}")
def read_notification(notification_id: int, session: sessionDeps) -> Notification:
    notification = session.get(Notification, notification_id)
    if not notification:
        raise HTTPException(status_code=404, detail="Notification not found")
    return notification #todo do 





@router.patch("/notification/{notification_id}") # add response_model=Notification
def update_notification(notification_id: int, notificatio: Notification, session: sessionDeps):
    notification_db :Notification = session.get(Notification, notification_id)
    if not notification_db:
        raise HTTPException(status_code=404, detail="Notification not found")
    notification_data = notificatio.model_dump(exclude_unset=True)
    notification_db.sqlmodel_update(notification_data)
    # notification_db.is_read = True
    # notification_db.is_seen = True
    session.add(notification_db)
    session.commit()
    session.refresh(notification_db)
    return notification_db


@router.delete("/notifications/{notification_id}")
def delete_notification(notification_id: int, session: sessionDeps):
    notification = session.get(Notification, notification_id)
    if not notification:
        raise HTTPException(status_code=404, detail="Notification not found")
    session.delete(notification)
    session.commit()
    return {"ok": True}



