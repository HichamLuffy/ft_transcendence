from app.models.chat.conversation import ConversationPairCreate, Conversation, t_conversation, ConversationType, ConversationRead
from app.dependencies import sessionDeps
from app.models.chat.conversation_member import ConversationMember, ConversationMemberCreate, ConversationMemberRead
from fastapi import HTTPException
from app.dependencies import CurrentUser
from app.models.chat.message import Message, MessageCreate, MessageRead
from sqlmodel import select, update, delete
from app.models.user import User
from sqlalchemy import func
from pydantic import BaseModel
from datetime import datetime


# ------------ Conversation ---------------------------

def create_pair_conversation(payload: ConversationPairCreate, session: sessionDeps, user: CurrentUser):

    conv : Conversation = Conversation()
    print("000000000000000000000000000000000000000000000000000000000000000000")
    session.add(conv)
    session.commit()
    session.refresh(conv)

    if not conv:
        raise HTTPException(status_code=500, detail="Failed to register conversation")

    try:
        create_conversation_member(ConversationMemberCreate(user_id=payload.receiver, conversation_id=conv.id), session)
        create_conversation_member(ConversationMemberCreate(user_id=user.id, conversation_id=conv.id), session)
    except HTTPException as err:
        delete_conversation(conv.id, session) #here
        raise err

    create_message(MessageCreate(conversation_id=conv.id, sender_id=user.id, content=payload.init_msg), session, user)

    return  ConversationRead.model_validate(conv)


def get_conversation(conversation_id: str, session: sessionDeps, user: CurrentUser) -> t_conversation :
    conv = session.get(Conversation, conversation_id)

    if not conv:
        raise HTTPException(status_code=404, detail="Conversation Not found")

    if not is_conversation_member(conversation_id, session, user):
        raise HTTPException(status_code=403, detail="User is not member")

    try:

        lastMessage = session.exec(select(Message)
                                    .where(Message.conversation_id == conv.id)
                                    .order_by(Message.created_at.desc())
                                    .limit(1)).first()

        

        me  = session.exec(select(ConversationMember).where(ConversationMember.user_id == user.id, ConversationMember.conversation_id == conversation_id)).first()
        
        
        unreadCount = len(session.exec(select(Message)
                                        .where(Message.conversation_id == conv.id,
                                               Message.sender_id != user.id,
                                               Message.created_at > me.last_read_at
                                               )
                                        ).all())
        
    except:
        raise HTTPException(status_code=500, detail="Failed to get Conversation")
    
    members: list[str] = []

    for member in conv.members:
        if (member.user_id != user.id):
            members.append(member.user_id)

    if conv.type == ConversationType.pair:
        conv.name = session.get(User, members[0]).profile.full_name # what if conversation contains one memeber or no members ?

    data: t_conversation = t_conversation  (id=conv.id,
                                            name=conv.name,
                                            type=conv.type,
                                            image="tal mnb3d",
                                            lastMessage=lastMessage.content,
                                            unreadCount=unreadCount,
                                            members=members )
    
    return data


def delete_conversation(conversation_id: str, session: sessionDeps):
    conv = session.get(Conversation, conversation_id)

    if conv is None:
        raise HTTPException(status_code=404, detail="Conversation Not Found")

    try:
        for msg in conv.messages:
            session.delete(msg)

        for member in conv.members:
            session.delete(member)

        session.delete(conv)

        session.commit()
    except:
        session.rollback()
        raise HTTPException(status_code=500, detail="failed to delete conversation")



def fetch_conversation_ids(user: CurrentUser, session: sessionDeps) -> list[str] :
    try:
        conv_ips : list[str] = session.exec(select(ConversationMember.conversation_id).where(ConversationMember.user_id == user.id))
    except:
        raise HTTPException(status_code=500, detail="failed to fetch conversations IDs")

    return conv_ips


def patch_last_read_at(conversation_id: str, user: CurrentUser, session: sessionDeps):
    conv: Conversation = session.get(Conversation, conversation_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation Not Found")
    if not is_conversation_member(conversation_id, session, user):
        raise HTTPException(status_code=403, detail="User is not a Member")
    try:
        session.exec(update(ConversationMember).where(ConversationMember.user_id == user.id).values(last_read_at=datetime.now()))
        session.commit()
    except:
        raise HTTPException(status_code=500, detail="failed to set last_read_at")


# ------------ ConversationMember ----------------------------

def create_conversation_member(payload: ConversationMemberCreate, session: sessionDeps) -> ConversationMember :

    user = session.get(User, payload.user_id)

    if not user:
        raise HTTPException(status_code=404, detail="User Not Found")

    try:
        member = ConversationMember.model_validate(payload)
    except:
        raise HTTPException(status_code=400, detais="Invalid request payload")


    session.add(member)
    session.commit()
    session.refresh(member)

    if not member:
        raise HTTPException(status_code=500, detail="Failed to register ConversationMember")
    
    return member

def get_conversation_members(conversation_id: str, session: sessionDeps, user:CurrentUser):
    conv: Conversation = session.get(Conversation, conversation_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation Not Found")

    return [member.user_id != user.id 
            for member in conv.members]





# -------------- Message ----------------------

def create_message(payload: MessageCreate, session: sessionDeps, user: CurrentUser) -> MessageRead :

    conv = session.get(Conversation, payload.conversation_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation Not Found")
    
    if not is_conversation_member(payload.conversation_id, session, user):
        raise HTTPException(status_code=403, detail="User is not member of the conversation")

    try:
        msg = Message.model_validate(payload, update={"sender_id":user.id})
    except:
        raise HTTPException(status_code=400, detail="Invalid request")


    session.add(msg)
    session.commit()
    session.refresh(msg)

    if not msg:
        raise HTTPException(status_code=500, detail="Failed to register Message")

    return MessageRead.model_validate(msg, update={"status":"sent"})



def get_messages(conversation_id: str, session: sessionDeps, user:CurrentUser)-> list[MessageRead] :

    conv = session.get(Conversation, conversation_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation Not Found")

    messages: list[Message] = session.exec(select(Message).where(Message.conversation_id == conversation_id)).all()

    if not messages:
        return []
    
    return [
        MessageRead.model_validate(msg)
        for msg in messages
    ]



#-------- Utils ----------------------------------------------

def is_conversation_member(conversation_id: str, session:sessionDeps, user:CurrentUser):
    return session.exec(select(ConversationMember)
                        .where(
                            ConversationMember.conversation_id == conversation_id, 
                            ConversationMember.user_id == user.id
                            )).all() != None


def does_conversation_exist_between_pair(otherUserId: str, user: CurrentUser, session: sessionDeps) ->  str:
    return session.exec(select(ConversationMember.conversation_id)
                       .join(Conversation)
                       .where(Conversation.type == ConversationType.pair, 
                              ConversationMember.user_id.in_([otherUserId, user.id]))
                       .group_by(ConversationMember.conversation_id)
                        .having(
                            func.count(func.distinct(ConversationMember.user_id)) == 2
                        )).first()





# ----------------- all ------------------ there is no net !!!!!!!!!!!!!!!! 


class data(BaseModel):
    conversation: ConversationRead
    members : list[ConversationMemberRead]
    messages: list[str]


def all(session:sessionDeps):
    conversations = session.exec(select(Conversation)).all()

    cc : list[data] = []

    for c in conversations:
        messages = session.exec(select(Message.content).where(Message.conversation_id == c.id)).all()
        cc.append(data(conversation=c, members=c.members, messages=messages))

    return cc