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
    print("Subscribed to notifications and chat channels")
    try:
        async for message in pubsub.listen():

            print("=======================================")
            print(f"======> [{message}]")
            print("=======================================")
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




# import os

# import redis.asyncio as redis


# def create_redis_client() -> redis.Redis:
#     return redis.Redis(
#         host=os.getenv("REDIS_HOST", "redis"),
#         port=6379,
#         password=os.getenv("REDIS_PASSWORD"),
#         decode_responses=True,
#         max_connections=20,
#     )



# from contextlib import asynccontextmanager

# from fastapi import FastAPI

# from app.core.redis_client import create_redis_client


# @asynccontextmanager
# async def lifespan(app: FastAPI):
#     app.state.redis = create_redis_client()

#     try:
#         yield
#     finally:
#         await app.state.redis.aclose()


# app = FastAPI(lifespan=lifespan)



# import json

# from redis.asyncio import Redis


# async def send_publisher_notification(
#     redis_client: Redis,
#     notification_event: dict,
# ) -> None:

#     await redis_client.publish(
#         "notifications",
#         json.dumps(notification_event),
#     )

# redis_client = request.app.state.redis

# await send_publisher_notification(
#     redis_client,
#     notification_event,
# )


# import asyncio
# import sys
# from contextlib import asynccontextmanager

# from fastapi import FastAPI

# from app.core.redis_client import create_redis_client


# @asynccontextmanager
# async def lifespan(app: FastAPI):
#     try:
#         with engine.connect():
#             pass

#     except Exception:
#         print(
#             "\n[ERROR] Could not connect to the database. "
#             "Please check if your database server is running "
#             "and your connection string is correct."
#         )
#         sys.exit(1)

#     # Initialize Redis
#     app.state.redis = create_redis_client()

#     # Start background task
#     task = asyncio.create_task(_rating_loop())

#     try:
#         yield

#     finally:
#         # Stop background task
#         task.cancel()

#         try:
#             await task
#         except asyncio.CancelledError:
#             pass

#         # Close Redis connection pool
#         await app.state.redis.aclose()

#         # Dispose database engine
#         engine.dispose()