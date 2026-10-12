from typing import Annotated
from sqlmodel import Field, SQLModel
from sqlalchemy import Column, Integer, String, Float, BigInteger , Boolean , Date, Table, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy import Column, Enum as SQLEnum
from enum import Enum
from pydantic import BaseModel 


class NotificationType(Enum):
    MESSAGE = 'MESSAGE'
    FRIEND = 'FRIEND' 
    LIKE = 'LIKE'
    REPLY = 'REPLY'
    MENTION = 'MENTION'
    PHOTO_TAG = 'PHOTO_TAG'
    REPOST = 'REPOST'
    NEW_FOLLOWER = 'NEW_FOLLOWER'
    CONTACT_JOINED = 'CONTEAT_JOINED'
    NEW_LIST_FOLLOWER = 'NEW_LIST_FOLLOWER'
    DIRECT_MESSAGE = 'DIRECT_MESSAGE'
    SPACE_STARTED = 'SPACE_STARTED'
    ACCOUNT_LIVE_BROADCAST = 'ACCOUNT_LIVE_BROADCAST' 
    ACCOUNT_NEW_POST = 'ACCOUNT_NEW_POST'
    RECOMMENDATIONS = 'RECOMMENDATIONS'
    NEWS_AND_MOMENTS = 'NEWS_AND_MOMENTS'
    CRISIS_ALERT = 'CRISIS_ALERT'
    SYSTEM = 'SYSTEM'
    COMMENT = 'COMMENT'

class DeliveryMethodType(Enum):
    IN_APP = 'IN_APP'
    PUSH = 'PUSH'
    EMAIL = 'EMAIL'
    SMS = 'SMS'


class Notification(SQLModel, table=True):
    __tablename__ = 'notifications'
    id: int | None = Field(default=None, primary_key=True, index=True)
    title:str = Field(index=True)
    body:str= Field(index=True)
    user_id:int= Field(index=True)
    sender_id:int= Field(index=True)
    #receiver_id : int
    is_read :bool= Field(index=True)
    is_seen :bool= Field(index=True)
    type_enum :NotificationType = Field(index=True)
    delivery_method :DeliveryMethodType= Field(index=True)
    reference_id :int = Field(index=True)
    create_at :str= Field(index=True)
    #create_at: datetime = Field(default_factory=datetime.utcnow, index=True)
    update_at :str= Field(default=None, index=True)
    delete_at :str= Field(default=None, index=True)
    def __repr__(self):
        return f"<Notification(Id={self.id}, Title={self.title}, Body={self.body}, User_id={self.user_id}, IsRead={self.is_read}, IsSeen={self.is_seen}, CreateAt={self.create_at} )>"
    
class NotificationReponedUpdate(SQLModel):
    
    is_read :bool | None = None
    is_seen :bool | None = None
    update_at :str | None = None
