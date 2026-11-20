from fastapi import HTTPException, APIRouter, Query, Body
from app.models.chat.conversation import t_conversation, ConversationShare, UnreadConversations
from app.dependencies import sessionDeps, CurrentUser
from app.utils.api_response import APIResponse
import app.services.chat.conversation as crud
from app.models.chat.message import Message, MessageRead, MessageCreate
from typing import Annotated
from datetime import datetime

router = APIRouter(prefix="/chat", tags=["chat"])


@router.get("/conversation", response_model=APIResponse[t_conversation])
def get_conversation(id: Annotated[str, Query()], session: sessionDeps, user: CurrentUser):
    conversation: t_conversation = crud.get_conversation(id, session, user)
    return APIResponse(data=conversation, message="ok")


@router.get("/conversations", response_model=APIResponse[list[t_conversation]])
def get_conversations(user: CurrentUser, session: sessionDeps):
    data : list[t_conversation] = crud.fetch_conversations(user, session)
    return APIResponse(data=data, message="ok")


@router.get('/messages', response_model=APIResponse[list[MessageRead]])
def get_messages(conversation_id: Annotated[str, Query()], session: sessionDeps, user: CurrentUser, before: Annotated[datetime | None, Query()] = None):
    messages = crud.get_messages(conversation_id, before , session, user)
    return APIResponse(message="ok", data=messages)


@router.post('/message', response_model=APIResponse[MessageRead])
def post_message(payload: Annotated[MessageCreate, Body()], session:sessionDeps, user:CurrentUser):
    msg: MessageRead = crud.create_message(payload, session, user)
    return APIResponse(message="ok", data=msg)


@router.patch('/setRead', response_model=APIResponse[str])
def patch_last_read_at(conversation_id: Annotated[str, Query()], user: CurrentUser, session: sessionDeps):
    crud.patch_last_read_at(conversation_id, user, session)
    return APIResponse(message="ok")
    

@router.get('/unreads', response_model=APIResponse[list[UnreadConversations]])
def get_unreads(user: CurrentUser, session: sessionDeps):
    try:
        unreads = crud.get_unread_convs(user, session)
        return APIResponse(message="ok", data=unreads)
    except ValueError as e :
        raise HTTPException(status_code=500, detail=str(e))


    