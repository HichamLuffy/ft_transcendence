
from fastapi import *
from fastapi.responses import HTMLResponse
import json
import ssl

# def ReadFile(fileName:str) -> str:
#     content:str = ""
#     file = open(fileName, "r")
#     content = file.read()
#     file.close()
#     return content

# htmlNotificatio:str = ReadFile("htmlNotificatio.html")

htmlNotificatio = """
<!DOCTYPE html>
<html>
    <head>
        <title> Notification </title>
    </head>
    <body>
        <h7>Notification</h7>
        <h1>Notification</h1>
        <h2>Notification</h2>
        <h3>Notification</h3>
        <h4>Notification</h4>
        <h4>Notification</h4>
        <h6>Notification</h6>

    </body>
</html>
"""
"""

# database/conversation_repository.py

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from models import ConversationMember


async def get_conversation_participants(
    db: AsyncSession,
    conversation_id: str,
) -> list[str]:
    result = await db.execute(
        select(ConversationMember.user_id).where(
            ConversationMember.conversation_id == conversation_id
        )
    )

    return list(result.scalars().all())
"""

class Notification:
    def __init__(self):
        pass
    def new_friend() ->str :
        return (f"You have a new friend :-)")

router = APIRouter(prefix="/notification")

class ConnectionManager:
    def __init__(self):
        self.active_connections: dict[str, list[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, channel_id: str):
        await websocket.accept()
        if channel_id not in self.active_connections:
            self.active_connections[channel_id] = []

        self.active_connections[channel_id].append(websocket)   

    def disconnect(self, websocket: WebSocket, channel_id: str):
        self.active_connections[channel_id].remove(websocket)

    async def send_personal_message(self, message: str, websocket: WebSocket):
        await websocket.send_text(message)

    async def broadcast(self, message: str, websocket: WebSocket, channel_id: str):
        for connection in self.active_connections[channel_id]:
            if connection is not websocket:
                await connection.send_text(message)
    
    async def send_push_notification(self, message: str):
       for connection in self.active_connections:
            await connection.send_text(message)

    async def handler(self, message):
        data = json.loads(message)
        req_id = data.get("client_id")
        print(f"Extracted ID: {req_id}")
        return (json.dumps({"status": "received", "id": req_id}))

manager = ConnectionManager()

@router.websocket("/ws/notification/{notification_id}")
async def websocket_endpoint(websocket_: WebSocket, client_id: int):
    notificatio:Notificatio = Notificatio()
    await manager.connect(websocket_)
    try:
        while True:
            data = await websocket_.receive_text()
            await manager.send_push_notification(f"Sending push alert to user{client_id} New Item (o_O)")
            await manager.send_personal_message(f"notification : {notificatio.new_friend()}", websocket_)
    except WebSocketDisconnect:
        manager.disconnect(websocket_)
        await manager.broadcast(f"Client #{client_id} left the chat")