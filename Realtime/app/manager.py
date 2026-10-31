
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

    # async def send_event_typing(self, user_id:str ,conversation_id:str, event: dict):
    #     conversation: set = self.rooms.get(conversation_id)

    #     for con in conversation:
    #         if con != user_id:
    #             await self.send_personal_event(con, event)
    #         else:
    #             print(f"the exclude user {con}")

    # def join_users_to_room(self, room_id:str, user_id:str):
    #     # if room_id not in rooms:
    #     # rooms[room_id] = set()
    #     self.rooms[room_id].add(user_id)

    # #[]->[1,2,3,4]
    # def delete_user_from_room(self, user_id:str):
    #     for k, v in self.rooms.items():
    #         if user_id in v:
    #             print(f"remove user:{user_id} in room_id{v}")
    #             v.remove.user_id
    #         if len(v) == 0:
    #             del self.rooms[k]
    # def get_room_by_user_id(self,  user_id)-> str | None:
    #     for k, v in self.rooms.items():
    #         if user_id in v:
    #             print(f"found :{user_id} in room_id{v}")
    #             return k
    #     return None
        
    # def disconnect_user(self,user_id):
    #     room_id = self.get_room_by_user_id(user_id)  
    #     if room_id in self.rooms:
    #         self.rooms[room_id].discard(user_id)

    #     if not self.rooms[room_id]:
    #         del self.rooms[room_id]
manager:ConnectionManager = ConnectionManager()

