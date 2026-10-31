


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
from app.security import verify_token
app = FastAPI(title="Trip Real-Time API")


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
  
    token = websocket.query_params.get("token")

    user_id = verify_token(token)
    if user_id is None:
        await websocket.close(code=1008)
        return 

    await manager.connect(websocket, user_id)
    print(f"Received event is {"open new"} teh user is {user_id}")

    try:
        while True:
            raw_event = await websocket.receive_json()
            print("RECEIVED EVENT:", raw_event)
            print("EVENT KEYS:", raw_event.keys())
            event_type = raw_event["Type"]
            if (event_type == "Notification"):
                manager.send_to_notification(user_id, raw_event)
    
            elif event_type == "Join":
                manager.join_users_to_room(
                    raw_event["data"]["Conversation_id"],
                    user_id
                )
                print(f"Received event is {event_type}")
            
            elif event_type == "Typing_status":
                await manager.send_event_typing(
                    user_id,
                    raw_event["data"]["Conversation_id"], 
                    raw_event
                )
                print(f"Received event is {event_type} teh user is {user_id}")
            
            elif event_type == "Chat_message":
                if (raw_event["data"]["Conversation_id"] is not None):
                    await manager.send_to_all_users(
                        user_id ,
                        raw_event["data"]["Conversation_id"], 
                        raw_event
                    )
                else:
                    await manager.send_personal_event(
                        raw_event["data"]["Recipient_id"], 
                        raw_event
                    )
                print(f"Received event is {event_type}")
    
    except WebSocketDisconnect:
        print(f"Received event is {"delete"} teh user is {user_id}")
        manager.disconnect(websocket, user_id)
        manager.disconnect_user(user_id)




