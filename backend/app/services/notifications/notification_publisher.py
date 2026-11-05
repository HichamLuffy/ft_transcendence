
import uuid
from typing import Any

import redis, os, json

# r = redis.Redis(
#     host="redis",
#     port=6379,
#     password=os.getenv("REDIS_PASSWORD"),
#     decode_responses=True
# )

# event = {
#     "event": "notification.created.v1",
#     "event_id": "evt_123",
#     "data": {
#         "notificationId": "notif_123",
#         "user_id": "user_456",
#         "type_enum": "FRIEND",
#         "title": "New friend request",
#         "body": "John sent you a friend request",
#         "reference_id": "friend_request_789"
#     }
# }

# result = r.publish("notifications", json.dumps(event))

# print("Published successfully!")
# print("Subscribers receiving event:", result)

# r.close()






def connect_to_redis():
    r = redis.Redis(
        host=os.getenv("REDIS_HOST", "redis"),
        port=6379,
        password=os.getenv("REDIS_PASSWORD"),
        decode_responses=True
    )

    # try:
    #     print("Redis connection:", r.ping())

    #     r.set("foo", "bar")
    #     print("Redis value:", r.get("foo"))

    # finally:
    #     r.close()
    return r
# event_id = f"evt_{uuid.uuid4()}"

#     event = {
#         "event": "notification.created.v1",
#         "event_id": event_id,
#         "data": {
#             "Type": "Notification",
#             "data": {
#                 "id": event_id,
#                 "user_id": "aVtlPXa",
#                 "type_enum": "FRIEND",
#                 "title": "New friend request",
#                 "body": "John sent you a friend request",
#                 "reference_id": "friend_request_789"
#             }
#         }
#     }


# def generate_event(notification_event: BaseModel | dict[str, Any]) -> dict:
#     if isinstance(notification_event, BaseModel):
#         notification_event = notification_event.model_dump(mode="json")

#     return {
#         "event": "notification.created.v1",
#         "event_id": f"evt_{uuid4()}",
#         "data": {
#             "type": "Notification",
#             "data": notification_event
#         }
#     }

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
    r = connect_to_redis()

    try:
        result = r.publish(
            "notifications",
            json.dumps(notification_event)
        )

        print("Subscribers receiving event:", result)

    finally:
        r.close()
"""
docker compose exec backend python -c "import redis, os; r=redis.Redis(host='redis', port=6379, password=os.getenv('REDIS_PASSWORD'), decode_responses=True); print(r.ping()); r.close()"
True

"""

"""

docker compose exec backend python -c '
import redis, os, json

r = redis.Redis(
    host="redis",
    port=6379,
    password=os.getenv("REDIS_PASSWORD"),
    decode_responses=True
)

event = {
    "event": "notification.created.v1",
    "event_id": "evt_123",
    "data": {
        "notificationId": "notif_123",
        "user_id": "user_456",
        "type_enum": "FRIEND",
        "title": "New friend request",
        "body": "John sent you a friend request",
        "reference_id": "friend_request_789"
    }
}

result = r.publish("notifications", json.dumps(event))

print("Subscribers receiving event:", result)

r.close()
'
"""

"""
docker compose exec backend python -c '
import redis, os, json

r = redis.Redis(
    host="redis",
    port=6379,
    password=os.getenv("REDIS_PASSWORD"),
    decode_responses=True
)

event = {
    "event_type": "notification",
    "data": {
        "notificationId": "notif_123",
        "user_id": "user_456",
        "type_enum": "FRIEND",
        "title": "New friend request",
        "body": "John sent you a friend request",
        "reference_id": "friend_request_789"
    }
}

result = r.publish("notifications", json.dumps(event))

print("Subscribers receiving event:", result)

r.close()
'
"""

"""
import asyncio

from fastapi import FastAPI
from app.redis_listener import redis_notification_listener

@app.on_event("startup")
async def startup_event():

    app.state.redis_listener = asyncio.create_task(
        redis_notification_listener()
    )
"""

