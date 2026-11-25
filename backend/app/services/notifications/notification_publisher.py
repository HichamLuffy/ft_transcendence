
import uuid
from typing import Any

import redis, os, json

from app.models.notifications.notifications_model import ChannelType

def connect_to_redis():
    redis_client = redis.Redis(
        host=os.getenv("REDIS_HOST", "redis"),
        port=6379,
        password=os.getenv("REDIS_PASSWORD"),
        decode_responses=True
    )

    return (redis_client)


def generate_event(event_data: dict, evnt_type:ChannelType):
    event =  {
            "event": "notification.created.v1",
            "event_id": f"evt_{uuid.uuid4()}",
            "data": {
                "Type": evnt_type,
                "data": event_data
            }
    }
    return event

def send_publisher_notification(notification_event: dict):
    redis_client = connect_to_redis()

    try:
        result = redis_client.publish(
            "notifications",
            json.dumps(notification_event)
        )

        print("Subscribers receiving event:", result)

    finally:
        redis_client.close()




def send_publisher_chat(event_chat: dict):
    redis_client = connect_to_redis()

    try:
        result = redis_client.publish(
            "chat_message",
            json.dumps(event_chat)
        )

        print("Subscribers receiving event:", result)

    finally:
        redis_client.close()