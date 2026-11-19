
from collections import defaultdict
from fastapi import WebSocket


class ConnectionManager:
    def __init__(self):
        self.rooms: dict[str, set[str]] = defaultdict(set)
        self.active_connections: dict[str, set[WebSocket]] = defaultdict(set)

    async def connect(self, websocket: WebSocket, user_id: str):
        await websocket.accept()
        self.active_connections[user_id].add(websocket)

    def disconnect(self, websocket: WebSocket, user_id: str):
        connections = self.active_connections.get(user_id)

        if connections:
            connections.discard(websocket)

            if not connections:
                self.active_connections.pop(user_id, None)

    async def send_personal_event(self, user_id: str, event: dict):
        connections = list(self.active_connections.get(user_id, set()))

        for websocket in connections:
            try:
                await websocket.send_json(event)
            except Exception:
                self.disconnect(websocket, user_id)

    async def send_to_notification(self, user_id: str, event: dict):
        await self.send_personal_event(user_id, event)

   
    async def send_to_all_users(self,  user_id:str ,Recipient_ids: set[str], event: dict):

        for user in Recipient_ids:
            if user != user_id:
                await self.send_personal_event(user, event)
            else:
                print(f"the exclude user {user}")
manager:ConnectionManager = ConnectionManager()

