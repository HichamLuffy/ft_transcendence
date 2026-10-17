
# from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Body
# from fastapi.responses import HTMLResponse
# import json
# import ssl

# from sqlmodel import SQLModel
# def ReadFile(fileName:str) -> str:
#     content:str = ""
#     file = open(fileName, "r")
#     content = file.read()
#     file.close()
#     return content


# htmlChat:str = ReadFile("htmlChat.html")

# app = FastAPI(title="RealTimeServicesApi")

# class ConnectionManager:
#     def __init__(self):
#         self.active_connections: dict[str, list[WebSocket]] = {}

#     async def connect(self, websocket: WebSocket, channel_id: str):
#         await websocket.accept()
#         if channel_id not in self.active_connections:
#             self.active_connections[channel_id] = []

#         self.active_connections[channel_id].append(websocket)   

#     def disconnect(self, websocket: WebSocket, channel_id: str):
#         self.active_connections[channel_id].remove(websocket)

#     async def send_personal_message(self, message: str, websocket: WebSocket):
#         await websocket.send_text(message)

#     async def broadcast(self, message: str, websocket: WebSocket, channel_id: str):
#         for connection in self.active_connections[channel_id]:
#             if connection is not websocket:
#                 await connection.send_text(message)
    
#     async def send_push_notification(self, message: str):
#        for connection in self.active_connections:
#             await connection.send_text(message)

#     async def handler(self, message):
#         data = json.loads(message)
#         req_id = data.get("client_id")
#         print(f"Extracted ID: {req_id}")
#         return (json.dumps({"status": "received", "id": req_id}))
        

# manager = ConnectionManager()


# from fastapi import WebSocket

# class NotificationManager:
#     def __init__(self):
#         self.active_connections: dict[str, WebSocket] = {}

#     async def connect(self, websocket: WebSocket, user_id: str):
#         await websocket.accept()
#         self.active_connections[user_id] = websocket 

#     def disconnect(self, user_id: str):
#         # Use .pop() to safely remove the key if it exists
#         self.active_connections.pop(user_id, None)

#     async def send_personal_message(self, message: str, websocket: WebSocket):
#         await websocket.send_text(message)
    
#     async def send_push_notification(self, message: str):
#         # Iterate over .values() to get the actual WebSocket objects
#         for connection in self.active_connections.values():
#             await connection.send_text(message)

#     async def send_message(self, id: str, message: str):
#         # Use .get() to avoid crashing with a KeyError if the user is offline
#         client = self.active_connections.get(id)
#         if not client:
#             await self.send_personal_message(message, client)
#             return
#         # Add 'await' since send_personal_message is an async function
#         await self.send_personal_message(message, client)



# n_manager = NotificationManager()

# @app.get("/chat")
# async def get():
#     return HTMLResponse(htmlChat)


# @app.websocket("/ws/chat/{chat_id}")
# async def websocket_endpoint(websocket_: WebSocket, chat_id: str):
#     await manager.connect(websocket_, chat_id)
#     try:
#         while True:
#             message = await websocket_.receive_text()
#             await manager.send_personal_message(f"You wrote : {message}", websocket_)
#             await manager.broadcast(f"User : {chat_id} says : {message}", websocket_, chat_id)
#             # await manager.handler(message)
#             # await manager.send_push_notification(f"Sending push alert to user{chat_id} New Item (o_O)")
#     except WebSocketDisconnect:
#         manager.disconnect(websocket_, chat_id)
#         await manager.broadcast(f"Client #{chat_id} left the chat", websocket_, chat_id)


# @app.websocket("/notification/{user_id}/ws")
# async def websocket_endpoint(websocket_: WebSocket, user_id: str):
#     await n_manager.connect(websocket_, user_id)
#     try:
#         while True:
            
#             message = await websocket_.receive_text()
           
#     except WebSocketDisconnect:
#         pass

    

# class NotificationPayload(SQLModel):
#     user_id: str
#     message: str

# @app.post("/")
# async def notify(user_id: Annotated[str, Body()]):
#     await n_manager.send_message(user_id, "Ha wahd salam o3alykom")
#     return "sent"





# from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Body
# from fastapi.responses import HTMLResponse
# from fastapi import WebSocket
# import json
# import ssl
# from pydantic import BaseModel
# from typing import List

# from sqlmodel import SQLModel

# def ReadFile(fileName:str) -> str:
#     content:str = ""
#     file = open(fileName, "r")
#     content = file.read()
#     file.close()
#     return content

# htmlLogin:str = ReadFile("htmlLogin.html")
# htmlChat:str = ReadFile("htmlChat.html")
    
# class MessagePayload(BaseModel):
#     sender_id: str
#     Message :str
#     receiver_ids: List[str]

# class UserLoginPalyload(BaseModel):
#     user_id:str

# class NotificationPayload(BaseModel):
#     Title:str
#     Body:str
#     Message :str
#     receiver_id: str
#     create_at: str

# from enum import Enum
# app = FastAPI(title="RealTimeServicesApi", version="1.0.0",
#     description="API documentation for Store API")





# @app.get("/login")
# async def login():
    
#     return HTMLResponse(htmlLogin)


# @app.get("/chat")
# async def chat():
#     return HTMLResponse(htmlChat)




# class ConnectionManager:
#     def __init__(self):
#         self.active_connections: dict[str, WebSocket] = {}

#     async def connect(self, websocket: WebSocket, user_id: str):
#         await websocket.accept()
#         self.active_connections[user_id] = websocket
#         print(f"User {user_id} connected")

#     async def disconnect(self, user_id: str):
#         websocket = self.active_connections.pop(user_id, None)
#         if websocket:
#             await websocket.close()

#         print(f"User {user_id} disconnected")

#     async def send_personal_message(self, message: str, user_id: str):
#         websocket = self.active_connections.get(user_id)
#         if websocket:
#             await websocket.send_text(message)

#     async def broadcast(self, message: str, user_ids: list[str]):
#         for user_id in user_ids:
#             await self.send_personal_message(message, user_id)

#     async def send_push_notification(self,payload: NotificationPayload):
#         websocket = self.active_connections.get(payload.receiver_id)
#         if websocket:
#             await websocket.send_json(payload.model_dump_json())

#     async def send_message(self, user_id: str, message: str):
#         await self.send_personal_message(message, user_id)


# manager = ConnectionManager()


      
# @app.websocket("/ws/login/{user_id}")
# async def websocket_endpoint(_websocket: WebSocket, user_id: str):
#     await manager.connect(_websocket, user_id)
#     try:
#         while True:
#            await _websocket.receive_text()
#     except WebSocketDisconnect:
#         await manager.disconnect(user_id)


# @app.post("/chat")
# async def chat_endpoint( payload: MessagePayload):
#     await manager.broadcast(payload.Message , payload.receiver_ids)

# @app.post("/notification")
# async def notification_endpoint(payload:NotificationPayload):
#     await manager.send_push_notification(payload)
  


# EVENT_ROUTES = {
#     "send_msg": 'handle_chat_message,'
#     "typing": handle_user_typing,
#     "send_noitifcation": noitifcation
# }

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

    await manager.connect(websocket, user_id)

    try:
        while True:
            raw_event = await websocket.receive_json()
            print(raw_event)
            event_type = raw_event["type"] 
            if event_type == "join":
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
