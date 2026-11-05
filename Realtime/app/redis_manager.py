import redis
import os
import json
import asyncio

from app.main import manager


async def redis_notification_listener():

    r = redis.Redis(
        host=os.getenv("REDIS_HOST", "redis"),
        port=6379,
        password=os.getenv("REDIS_PASSWORD"),
        decode_responses=True
    )

    pubsub = r.pubsub()
    pubsub.subscribe("notifications")

    print("Listening for Redis notifications...")

    try:
        while True:
            message = pubsub.get_message(
                ignore_subscribe_messages=True,
                timeout=1.0
            )

            if message:
                notification = json.loads(message["data"])

                print("Notification received:", notification)

                # user_id = notification["data"]["user_id"]

                # # Send notification to WebSocket client
                # await manager.send_to_user(
                #     user_id,
                #     notification
                # )

            await asyncio.sleep(0.01)

    finally:
        pubsub.close()
        r.close()
