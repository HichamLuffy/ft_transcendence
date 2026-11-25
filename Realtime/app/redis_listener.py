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
        # while True:
        async for message in pubsub.listen():

            # message = await pubsub.get_message(
            #     ignore_subscribe_messages=True,
            #     timeout=1.0
            # )
            print("=======================================")
            print(f"======> [{message}]")
            print("=======================================")
            """
            [{'Type': 'chat_message', 'data': {'Type': 'Chat_message', 'data': {'id': 'N0TjUh8', 'User_id': '7dw4VZl', 'Conversation_id': 'eDXyXQm', 'Recipient_id': ['0kWfrWV'], 'content': 'ccc'}}}]
            """
            if (message):

                if message["type"] == "message":
                    notification = json.loads(message["data"])

                    # Extract the actual notification payload
                    if message["channel"] == "notifications":
                        data = notification["data"]["data"]
                        user_id = data["user_id"]
                        print("=======================================")
                        print("🔔 REDIS NOTIFICATION RECEIVED")
                        # print("📡 Event:", notification["event"])
                        # print("🆔 Event ID:", notification["event_id"])
                        # # print("📦 Type:", notification["data"]["Type"])
                        # # print("👤 User ID:", data["user_id"])
                        # # print("📌 Title:", data["title"])
                        # # print("📝 Body:", data["body"])
                        # # print("🏷️ Type:", data["type_enum"])
                        print(f"\n [{notification["data"]}]")
                        print(f"\n [{data}]")

                        print("=======================================")
                        await manager.send_to_notification(
                                    user_id,
                                    notification["data"]
                                )
                    elif message["channel"] == "chat_message":
                        data = notification["data"]["data"]
                        user_id = data["data"]["User_id"]
                        recipient_ids = data["data"]["Recipient_id"]
                        raw_event = data
                        print("=======================================")
                        print("🔔 REDIS CHAT NOTIFICATION RECEIVED")
                        print("---------------------------------------")

                        print("📦 Notification Type:", notification["data"]["Type"])

                        print("💬 Event Type:", data["Type"])

                        chat_data = data["data"]

                        print("🆔 Message ID:", chat_data["id"])
                        print("👤 Sender ID:", chat_data["User_id"])
                        print("💬 Conversation ID:", chat_data["Conversation_id"])
                        print("📨 Recipient IDs:", ", ".join(chat_data["Recipient_id"]))
                        print("📝 Message Content:", chat_data["content"])

                        print("=======================================")

                        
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

"""
[{'title': 'Trip invite', 'body': 'test1@gmail.com sent you invitation to join the trip ".ggggggg"', 'type_enum': 'TRIP', 'reference_id': 'avhNoKn', 'id': 'xIK5RXR', 'user_id': 'aVtlPXa', 'created_at': '2026-11-05T09:51:32.102395', 'updated_at': None, 'is_read': False, 'is_seen': False}]

"""
"""
[{'id': 'evt_85821b40-8788-4f9f-826d-d98f9c651734', 'user_id': 'aVtlPXa', 'type_enum': 'FRIEND', 'title': 'New friend request', 'body': 'John sent you a friend request', 'reference_id': 'friend_request_789'}]
"""