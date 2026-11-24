
import uuid
from typing import Any

import redis, os, json

def connect_to_redis():
    redis_client = redis.Redis(
        host=os.getenv("REDIS_HOST", "redis"),
        port=6379,
        password=os.getenv("REDIS_PASSWORD"),
        decode_responses=True
    )

   
    return redis_client


def generate_event(notification_event: dict):
    event =  {
            "event": "notification.created.v1",
            "event_id": f"evt_{uuid.uuid4()}",
            "data": {
                "Type": "Notification",
                "data": notification_event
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
