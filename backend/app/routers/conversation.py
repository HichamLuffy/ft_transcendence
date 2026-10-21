from fastapi import HTTPException, APIRouter, Query
from app.models.chat.conversation import t_conversation, ConversationRead, ConversationPairCreate
from app.dependencies import sessionDeps, CurrentUser
from app.utils.api_response import APIResponse
import app.services.chat.conversation as crud
from app.models.chat.message import Message, MessageRead, MessageCreate
from sqlmodel import select
from typing import Annotated

router = APIRouter(prefix="/chat", tags=["chat"])


@router.get("/conversation", response_model=APIResponse[t_conversation])
def get_conversation(id: str, session: sessionDeps, user: CurrentUser):
    conversation: t_conversation = crud.get_conversation(id, session, user)
    return APIResponse(data=conversation, message="ok")



@router.get("/conversations", response_model=APIResponse[list[t_conversation]])
def get_conversations(user: CurrentUser, session: sessionDeps):
    data : list[t_conversation] = crud.fetch_conversations(user, session)
    return APIResponse(data=data, message="ok")



@router.get('/messages', response_model=APIResponse[list[MessageRead]])
def get_messages(conversation_id:Annotated[str, Query()], index: Annotated[int, Query()] ,session:sessionDeps, user:CurrentUser):
    messages = crud.get_messages(conversation_id, index , session, user)
    return APIResponse(message="ok", data=messages)



@router.post('/message', response_model=APIResponse[MessageRead])
def post_message(payload: MessageCreate, session:sessionDeps, user:CurrentUser):
    msg: MessageRead = crud.create_message(payload, session, user)
    return APIResponse(message="Message Sent", data=msg)


@router.patch('/conversation/last_read_at', response_model=APIResponse[str])
def patch_last_read_at(conversation_id: str, user: CurrentUser, session: sessionDeps):
    crud.patch_last_read_at(conversation_id, user, session)
    return APIResponse(message="ok")
    

@router.get('/conversation/check', response_model=APIResponse) #ok | what for ?
def check_conversation_pair(user_id: str, session: sessionDeps, user: CurrentUser):
    conv = crud.does_conversation_exist_between_pair(user_id, user, session)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation Not Found")
    return APIResponse(message="OK", data=conv)




@router.delete('/conversation', response_model=APIResponse) #here
def delete_conversation(conversation_id: str, session: sessionDeps, user: CurrentUser):
    crud.delete_conversation(conversation_id, session)
    return APIResponse(message="deleted")

@router.get('/unreads', response_model=APIResponse[int])
def get_unreads(user: CurrentUser, session: sessionDeps):
    try:
        count = crud.get_unread_conv_count(user, session)
        return APIResponse(message="ok", data=count)
    except ValueError as e :
        raise HTTPException(status_code=500, detail=str(e))


@router.patch('/block_unblock_user', response_model=APIResponse[str])
def block_unblock_user(session: sessionDeps, user: CurrentUser, conversation_id: Annotated[str, Query()], target_user: Annotated [str, Query()]):
    res = crud.block_unblock_user(session, user, conversation_id, target_user)

    msg:str = "blocked"
    if not res:
        msg = "unblocked"
    return APIResponse(message=msg)
    