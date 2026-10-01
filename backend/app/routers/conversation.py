from fastapi import HTTPException, APIRouter, Query
from app.models.chat.conversation import t_conversation, ConversationRead, ConversationPairCreate
from app.dependencies import sessionDeps, CurrentUser
from app.utils.api_response import APIResponse
import app.services.chat.conversation as crud
from app.models.chat.message import Message, MessageRead, MessageCreate
from sqlmodel import select
from typing import Annotated

router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("/conversation_pair", response_model=APIResponse[ConversationRead])
def conversation_create(payload: ConversationPairCreate, session: sessionDeps, user: CurrentUser):
    try:
        conv = crud.create_pair_conversation(payload, session, user)
    except ValueError as e:
        raise HTTPException(status_code=500, detail=str(e))
    
    return APIResponse(
        data=ConversationRead.model_validate(conv),
        message="conversation created"
    )



@router.get("/conversation", response_model=APIResponse[t_conversation])
def get_conversation(id: str, session: sessionDeps, user: CurrentUser):

    try:
        conversation = crud.get_conversation(id, session, user)
        return APIResponse(data=conversation, message="ok")
    except ValueError as e:
        raise HTTPException(status_code=500, detail=str(e))
    # print(">>>>>>>>>>>>>>>>>>>>>>>>>>>>>", conversations, "<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<")
    # conv = session.exec(select())
    # conversation_reads = [
    #     ConversationRead.model_validate(conv)
    #     for conv in conversations
    # ]

@router.get("/conversation_ids", response_model=APIResponse[list[str]])
def get_conversation_ids(user: CurrentUser, session: sessionDeps):
    return APIResponse(data=crud.fetch_conversation_ids(user, session), message="ok")




@router.delete('/conversation', response_model=APIResponse)
def delete_conversation(conversation_id: str, session: sessionDeps, user: CurrentUser):
    try:
        crud.delete_conversation(conversation_id, session)
    except ValueError as e:
        return APIResponse(message=str(e))
    return APIResponse(message=conversation_id+ " got deleted successfuly")


@router.get('/messages', response_model=APIResponse[list[MessageRead]])
def get_messages(conversation_id:str,session:sessionDeps, user:CurrentUser):
    try:
        messages = crud.get_messages(conversation_id , session, user)
        return APIResponse(message="ok", data=messages)
    except ValueError as e:
        return APIResponse(message=str(e))


@router.post('/message', response_model=APIResponse[MessageRead])
def post_message(payload: MessageCreate, session:sessionDeps, user:CurrentUser):
    try:
        msg: MessageRead = crud.create_message(payload, session, user)
        # msg2 = msg.model_validate(MessageRead)
        # print("88888888888888888888888888888888888888888888888888888", msg2)
        return APIResponse(message="Message Sent", data=msg)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    

@router.get('/conversation/check', response_model=APIResponse)
def check_conversation_pair(user_id: str, session: sessionDeps, user: CurrentUser):
    try:
        res = crud.does_conversation_exist_between_pair(user_id, user, session)
        return APIResponse(message="OK", data=res)
    except ValueError as e:
        raise HTTPException(status_code="404", detail=str(e))

@router.patch("/messages/state", response_model=APIResponse[str])
def update_message_state(conversation_id: str, state: str, session: sessionDeps, user: CurrentUser):
    if state != "deliverd" and state != "read":
        raise HTTPException(status_code=400, detail="Invalid Request")
    try:
        res = crud.update_message_state(conversation_id, state, session, user)
        return APIResponse(message="ok", data=res)
    except HTTPException as e:
        raise e

