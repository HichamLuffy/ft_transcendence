import redis.asyncio as redis
import os
import json
import asyncio

from app.manager import manager

def connect_to_redis():
    redis_server = redis.Redis(
        host=os.getenv("REDIS_HOST", "redis"),
        port=6379,
        password=os.getenv("REDIS_PASSWORD"),
        decode_responses=True
    )
    return (redis_server)
async def redis_notification_listener():

    r = connect_to_redis()

    pubsub = r.pubsub()
    await pubsub.subscribe("notifications")

    print("Redis listener started!")
    print("Subscribed to notifications channel")

    try:
        async for message in pubsub.listen():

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
