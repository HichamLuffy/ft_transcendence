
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

    async def send_to_users(self, user_ids: list[str], event: dict):
        for user_id in set(user_ids):
            await self.send_personal_event(user_id, event)


    async def send_to_all_users(self,  user_id:str ,conversation_id:str, event: dict):
        conversation: set = self.rooms.get(conversation_id)
        if (conversation == None):
            return
        for con in conversation:
            if con != user_id:
                await self.send_personal_event(con, event)
            else:
                print(f"the exclude user {con}")

    async def send_event_typing(self, user_id:str ,conversation_id:str, event: dict):
        conversation: set = self.rooms.get(conversation_id)

        for con in conversation:
            if con != user_id:
                await self.send_personal_event(con, event)
            else:
                print(f"the exclude user {con}")

    def join_users_to_room(self, room_id:str, user_id:str):
        self.rooms[room_id].add(user_id)


    def delete_user_from_room(self, user_id:str):
        room = self.rooms.get(user_id)

        # for k, v in self.rooms.items():
        #     if user_id in v:
        #         v.remove.user_id
        #     if len(v) == 0:
        #         del self.rooms[k]

manager:ConnectionManager = ConnectionManager()

