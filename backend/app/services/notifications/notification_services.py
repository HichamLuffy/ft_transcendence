from app.models.notifications.notifications_model import Notification , NotificationType, DeliveryMethodType , UpdateNotification
from app.dependencies import sessionDeps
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
from app.dependencies import CurrentUser
from app.services.users import get_user_by_id

class GenerateNotification:
    # def __init__(
    #         self, title, body, user_id, 
    #         sender_id, is_read, is_seen, 
    #         type_enum, delivery_method, reference_id,
    #         create_at, update_at=None, delete_at=None):
       
    def generate_message_notification(
            self, title:str, body:str, user_id:int , 
            sender_id:int, is_read:bool, is_seen:bool, 
            type_enum:NotificationType, delivery_method:DeliveryMethodType, 
            reference_id:int, create_at:str = str(dt.datetime.now()), 
            update_at : str =None, delete_at : str =None
            )->Notification | None :
        # if is_seen == True or is_read == True:
        #     return None
        #     # Throwing a standard value error with a message
        #     # raise ValueError("The provided notifcation is invalid.")
        __notification_obj :Notification = None
        __notification_obj.title = title
        __notification_obj.body = body
        __notification_obj.user_id = user_id
        __notification_obj.sender_id = sender_id
        __notification_obj.is_read = is_read
        __notification_obj.is_seen = is_seen
        __notification_obj.type_enum =type_enum
        __notification_obj.delivery_method = delivery_method
        __notification_obj.reference_id = reference_id
        __notification_obj.create_at  = create_at
        __notification_obj.update_at = update_at
        __notification_obj.delete_at = delete_at
        return (__notification_obj)


class NotificationService:
    def send_notification(
        payload :Notification, 
        session:sessionDeps,
        user : CurrentUser
        ):
        create_new_notification(payload, session, user)
        #TODO WE CALL THE REAL-TIME SERVICE
        # TO SEND TO USER IF ONLINE
        # url = "http://127.0.0.1:8000/notifications/"
        # response = requests.post(url, json=payload, timeout=10)
        # print("Status Code:", response.status_code)
        # print("Response JSON:", response.json())
    

def create_new_notification(
    notification:Notification, 
    session:sessionDeps,
    user: CurrentUser
    ):
    if notification.is_read == True:
        raise HTTPException(status_code=404, detail="A new notification cannot be marked as read when it is first created.")
    if notification.is_seen == True:
            raise HTTPException(status_code=404, detail="A new notification cannot be marked as seen when it is first created.")
    session.add(notification)
    session.commit()
    session.refresh(notification)

def get_notification_by_id(notification_id: int, session: sessionDeps):
    notification = session.get(Notification, notification_id)
    if not notification:
        raise HTTPException(status_code=404, detail="Notification not found")
    return notification #todo do 


def get_range_notifications(
    session: sessionDeps,
    offset: int ,
    limit: Annotated)-> list[Notification] :
    notifications:list[Notification] = session.exec(select(Notification).offset(offset).limit(limit)).all()
    return notifications

def update_notification(
    notification_id: int, 
    notificatio: UpdateNotification, 
    session: sessionDeps
):
    notification_db :Notification = session.get(Notification, notification_id)
    if not notification_db:
        raise HTTPException(status_code=404, detail="Notification not found")
    
    # notification_data = notificatio.model_dump(exclude_unset=True)
    # notification_db.sqlmodel_update(notification_data)

    if notification_db.is_read == False and notificatio.is_read == True:
        notification_db.is_read = True
    if notification_db.is_seen == False and notificatio.is_seen == True:
        notification_db.is_seen = True

    session.add(notification_db)
    session.commit()
    session.refresh(notification_db)
    return notificatio



def delete_notification(notification_id: int, session: sessionDeps):
    notification = session.get(Notification, notification_id)
    if not notification:
            raise HTTPException(status_code=404, detail="Notification not found")
    session.delete(notification)
    session.commit()
    return notification


def get_user_by_notification_id(notification_id: int, session: sessionDeps):
    pass
def is_valide_user_id(user_id: int, session: sessionDeps):
    user = get_user_by_id(session, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="user :-) not found")
    return user
