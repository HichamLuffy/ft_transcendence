
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.responses import HTMLResponse
import json
import queue
import ssl
def ReadFile(fileName:str) -> str:
    content:str = ""
    file = open(fileName, "r")
    content = file.read()
    file.close()
    return content
htmlChat:str = ReadFile("htmlChat.html")
htmlNotificatio:str = ReadFile("htmlNotificatio.html")





app = FastAPI(title="YouBass")




class Chat:
    pass
class Notification:
    pass
#TODO: 

class ConnectionManager:
    def __init__(self):
        # {str: list}
        self.active_connections: dict[str, list[WebSocket]] = {}
    async def connect(self, websocket: WebSocket, channel_id: str):
        await websocket.accept()
        # If this is the first person joining this channel, create the list
        if channel_id not in self.active_connections:
            self.active_connections[channel_id] = []
            
        # Now it's safe to append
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

    # TODO:  file handler
    # TODO:  sends binary data.
    # TODO:  serializes and sends JSON.
    # TODO:
    # TODO:
    # TODO:
    # TODO:
    # TODO:
    # TODO:
    # TODO:
    # TODO:
manager = ConnectionManager()


@app.get("/chat")
async def get():
    return HTMLResponse(htmlChat)

@app.get("/notificatio")
async def get():
    return HTMLResponse(htmlNotificatio)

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
        manager.disconnect(websocket_)
        await manager.broadcast(f"Client #{chat_id} left the chat")

@app.websocket("/ws/notification/{notification_id}")
async def websocket_endpoint(websocket_: WebSocket, client_id: int):
    await manager.connect(websocket_)
    try:
        while True:
            data = await websocket_.receive_text()
            data.J
            await manager.send_push_notification(f"Sending push alert to user{client_id} New Item (o_O)")
            await manager.send_personal_message(f"notification : {data}", websocket_)
    except WebSocketDisconnect:
        manager.disconnect(websocket_)
        await manager.broadcast(f"Client #{client_id} left the chat")
   
