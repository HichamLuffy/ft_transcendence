import redis.asyncio as redis
import os
import json
import asyncio

from app.manager import manager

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
async def redis_notification_listener():

    r = connect_to_redis()

    pubsub = r.pubsub()
    await pubsub.subscribe("notifications")

    print("Redis listener started!")
    print("Subscribed to notifications channel")

    try:
        # while True:
        async for message in pubsub.listen():

            # message = await pubsub.get_message(
            #     ignore_subscribe_messages=True,
            #     timeout=1.0
            # )

            if (message):

                if message["type"] == "message":
                    notification = json.loads(message["data"])

                    # Extract the actual notification payload
                    data = notification["data"]["data"]

                    print("=======================================")
                    print("🔔 REDIS NOTIFICATION RECEIVED")
                    print("📡 Event:", notification["event"])
                    print("🆔 Event ID:", notification["event_id"])
                    # print("📦 Type:", notification["data"]["Type"])
                    # print("👤 User ID:", data["user_id"])
                    # print("📌 Title:", data["title"])
                    # print("📝 Body:", data["body"])
                    # print("🏷️ Type:", data["type_enum"])
                    print(f"\n [{notification["data"]}]")
                    print("=======================================")

                    user_id = data["user_id"]
                    await manager.send_to_notification(
                            user_id,
                            notification["data"]
                        )

            # await asyncio.sleep(0.01)
           

    except ValueError as e:
        print("🚨 =======================================")
        print("❌ VALUE ERROR!")
        print(f"📝 Error details: {e}")
        print("🔄 Check your JSON parsing or data format.")
        print("🚨 =======================================")
    finally:
        print("=======================================")
        print("Finally clean all  -:)")
        print("=======================================")
        await pubsub.aclose()
        await r.aclose()

"""
[{'title': 'Trip invite', 'body': 'test1@gmail.com sent you invitation to join the trip ".ggggggg"', 'type_enum': 'TRIP', 'reference_id': 'avhNoKn', 'id': 'xIK5RXR', 'user_id': 'aVtlPXa', 'created_at': '2026-11-05T09:51:32.102395', 'updated_at': None, 'is_read': False, 'is_seen': False}]

"""
"""
[{'id': 'evt_85821b40-8788-4f9f-826d-d98f9c651734', 'user_id': 'aVtlPXa', 'type_enum': 'FRIEND', 'title': 'New friend request', 'body': 'John sent you a friend request', 'reference_id': 'friend_request_789'}]
"""