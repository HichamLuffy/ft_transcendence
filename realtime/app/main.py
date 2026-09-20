
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.responses import HTMLResponse
from app.routers import  notification
import json
import ssl
def ReadFile(fileName:str) -> str:
    content:str = ""
    file = open(fileName, "r")
    content = file.read()
    file.close()
    return content
htmlChat:str = ReadFile("htmlChat.html")


app = FastAPI(title="RealTimeServicesApi")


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


@app.get("/chat")
async def get():
    return HTMLResponse(htmlChat)


@app.websocket("/ws/chat/{chat_id}")
async def websocket_endpoint(websocket_: WebSocket, chat_id: str):
    await manager.connect(websocket_, chat_id)
    try:
        while True:
            message = await websocket_.receive_text()
            await manager.send_personal_message(f"You wrote : {message}", websocket_)
            await manager.broadcast(f"User : {chat_id} says : {message}", websocket_, chat_id)
            # await manager.handler(message)
            # await manager.send_push_notification(f"Sending push alert to user{chat_id} New Item (o_O)")
    except WebSocketDisconnect:
        manager.disconnect(websocket_, chat_id)
        await manager.broadcast(f"Client #{chat_id} left the chat", websocket_, chat_id)


app.include_router(notification.router)
