

import asyncio


from app.redis_listener import redis_notification_listener
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from pydantic import BaseModel, Field
import json
from app.manager import manager

from app.security import verify_token

app = FastAPI(title="Trip Real-Time API")

@app.on_event("startup")
async def startup_event():

    print("🚀 Starting realtime notification listener")

    app.state.redis_task = asyncio.create_task(
        redis_notification_listener()
    )

@app.websocket("/realTime/ws")
async def websocket_endpoint(websocket: WebSocket):
  
    print("WebSocket path:", websocket.url.path)
    print("WebSocket query:", websocket.url.query)
    token = websocket.query_params.get("token")

    user_id = verify_token(token)
    if user_id is None:
        await websocket.close(code=1008)
        return 

    await manager.connect(websocket, user_id)
   
    try:
        while True:
            raw_event = await websocket.receive_json()
            event_type = raw_event["Type"]
            if (event_type == "Notification"):
                manager.send_to_notification(user_id, raw_event)
            elif event_type == "Chat_message":
                await manager.send_to_all_users(
                    user_id ,
                    raw_event["data"]["Recipient_id"], 
                    raw_event
                )
    
    except WebSocketDisconnect:
        manager.disconnect(websocket, user_id)




@app.on_event("shutdown")
async def shutdown_event():

    app.state.redis_listener.cancel()
    try:
        await app.state.redis_listener
    except asyncio.CancelledError:
        pass