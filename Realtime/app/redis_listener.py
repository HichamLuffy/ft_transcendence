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
    await pubsub.subscribe("notifications", "chat_message")

    print("Redis listener started!")
    print("Subscribed to notifications channel")

    try:
        async for message in pubsub.listen():

            if (message):

                if message["type"] == "message":
                    notification = json.loads(message["data"])

                    if message["channel"] == "notifications":
                        data = notification["data"]["data"]
                        user_id = data["user_id"]
                        await manager.send_to_notification(
                                    user_id,
                                    notification["data"]
                                )
                    elif message["channel"] == "chat_message":
                        data = notification["data"]["data"]
                        user_id = data["data"]["User_id"]
                        recipient_ids = data["data"]["Recipient_id"]
                        raw_event = data
                        chat_data = data["data"]                        
                        await manager.send_to_all_users(
                                            user_id ,
                                            recipient_ids,
                                            raw_event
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
