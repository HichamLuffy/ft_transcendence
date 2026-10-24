


from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from pydantic import BaseModel, Field
import json
from app.manager import manager
from app.schemas import ChatMessageEvent, NotificationRequest, MessageEvent

from app.services import (
    create_chat_message,
    create_notification,
    messages,
    notifications,
)

app = FastAPI(title="Trip Real-Time API")


# def get_demo_participants(conversation_id: str, sender_id: str):
#     # Replace with database-backed conversation membership.
#     return [sender_id]
def get_demo_participants(conversation_id: str, sender_id: str):
    participants = {
        "conv_1": ["alice", "bob"],
        "conv_2": ["user1", "user2", "user3"],

    }
    return participants.get(conversation_id, [])

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    # Demo only. Replace with authenticated user identity.
    user_id = websocket.query_params.get("user_id")

    if not user_id:
        await websocket.close(code=1008)
        return
    # user_id = verify_token(token)
    # if user_id is None:
    #     await websocket.close(code=1008)
    #     return 

    await manager.connect(websocket, user_id)

    try:
        while True:
            raw_event = await websocket.receive_json()
            print(raw_event)
            event_type = raw_event["type"]
            if (event_type == "Notification"):
                manager.send_to_notification(user_id, raw_event)
            elif event_type == "login":
                pass
                """
                TODO: 
                First time login open web-socket to user
                and if open new tabs open one new web-socket that enough

                """

            elif event_type == "join":
                manager.join_users_to_room(
                    raw_event["conversation_id"],
                    raw_event["username"]
                )
                print(f"Received event is {event_type}")
            
            elif event_type == "typing_status":
                await manager.send_event_typing(
                    user_id,
                    raw_event["conversation_id"], 
                    raw_event
                )
                print(f"Received event is {event_type} teh user is {user_id}")
            
            elif event_type == "chat_message":
                await manager.send_to_all_users(
                    user_id ,
                    raw_event["conversation_id"], 
                    raw_event
                )
                print(f"Received event is {event_type}")
    
    except WebSocketDisconnect:
        manager.disconnect(websocket, user_id)
        manager.delete_user_from_room(user_id)


@app.post("/notifications", status_code=201)
async def post_notification(payload: NotificationRequest):
    notification = await create_notification(
        receiver_id=payload.receiver_id,
        title=payload.title,
        body=payload.body,
        manager=manager,
    )

    return notification.model_dump(mode="json")


@app.get("/messages/{conversation_id}")
async def get_messages(conversation_id: str):
    return [
        message.model_dump(mode="json")
        for message in messages
        if message.conversation_id == conversation_id
    ]


@app.get("/notifications/{user_id}")
async def get_notifications(user_id: str):
    return [
        notification.model_dump(mode="json")
        for notification in notifications
        if notification.receiver_id == user_id
    ]


#  try:
#                 event = ChatMessageEvent.model_validate(raw_event)
#                 print("before: print eveent")
#                 print(event)

#             except Exception:
#                 await websocket.send_json({
#                     "type": "error",
#                     "detail": "Invalid event payload",
#                 })
#                 continue

#             participants = get_demo_participants(
#                 event.conversation_id,
#                 user_id,
#             )

#             message = await create_chat_message(
#                 sender_id=user_id,
#                 conversation_id=event.conversation_id,
#                 content=event.content,
#                 participant_ids=participants,
#                 manager=manager,
#             )

#             await websocket.send_json({
#                 "type": "chat.message.accepted",
#                 "data": message.model_dump(mode="json"),
#             })
