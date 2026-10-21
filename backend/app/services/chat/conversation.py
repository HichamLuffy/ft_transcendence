from app.models.chat.conversation import ConversationPairCreate, Conversation, t_conversation, t_messageMember, ConversationType, ConversationRead
from app.dependencies import sessionDeps
from app.models.chat.conversation_member import ConversationMember, ConversationMemberCreate, ConversationMemberRead
from fastapi import HTTPException

from app.dependencies import CurrentUser
from app.models.chat.message import Message, MessageCreate, MessageRead
from sqlmodel import select, update, delete, Session
from app.models.user import User
from sqlalchemy import func
from pydantic import ValidationError
from datetime import datetime
from app.models.trip import Trip
from app.models.trip_member import TripMember
from app.services.users import get_user_by_id

from typing import TYPE_CHECKING



# ------------ Conversation ---------------------------

def create_pair_conversation(target_id: str, session: Session, user_id: str):

    conv : Conversation = Conversation()
    session.add(conv)
    session.commit()
    session.refresh(conv)

    if not conv:
        raise HTTPException(status_code=500, detail="Failed to register conversation")

    try:
        create_conversation_member(ConversationMemberCreate(user_id=target_id, conversation_id=conv.id), session)
        create_conversation_member(ConversationMemberCreate(user_id=user_id, conversation_id=conv.id), session)
    except HTTPException as err:
        delete_conversation(conv.id, session) #here
        raise err

    # create_message(MessageCreate(conversation_id=conv.id, sender_id=user.id, content=payload.init_msg), session, user)

    return  ConversationRead.model_validate(conv)


def create_group_conversation(session: sessionDeps, user_id: str, trip: Trip) -> ConversationRead:

    #---------------
    
    user_ids: list[str] = [tm.user_id for tm in trip.members]

    #-----------------

    conv: Conversation = Conversation(type=ConversationType.group, name=trip.name)


    try:
        Conversation.model_validate(conv)
    except:
        raise ValueError("Bad Input")
       
    try:
        session.add(conv)
        session.commit()
        session.refresh(conv)
    except:
        session.rollback()
        raise ValueError("Failed to register group conversation")
    try:
        for id in user_ids:
            session.add(ConversationMember(conversation_id=conv.id, user_id=id))
        session.commit()
    except:
        session.delete(conv)
        ValueError("Failed to register group conversation")    
    
    return ConversationRead.model_validate(conv)



def get_conversation(conversation_id: str, session: Session, user: User) -> t_conversation :
    conv = session.get(Conversation, conversation_id)


    if not conv:
        raise HTTPException(status_code=404, detail="Conversation Not found")

    conv_membership = session.exec(select(ConversationMember).where(ConversationMember.conversation_id == conversation_id, ConversationMember.user_id == user.id)).one()
    if not conv_membership:
        raise HTTPException(status_code=403, detail="User is not member")


    try:

        message = session.exec(select(Message)
                                    .where(Message.conversation_id == conv.id)
                                    .order_by(Message.created_at.desc())
                                    .limit(1)).first()
        last_message = ""
        if (message):
            last_message = message.content
        
        me  = get_my_conversation_membership(conversation_id, user, session)
        
        
        unreadCount = len(session.exec(select(Message)
                                        .where(Message.conversation_id == conv.id,
                                               Message.sender_id != user.id,
                                               Message.created_at > me.last_read_at
                                               )
                                        ).all())
        
    except:
        raise HTTPException(status_code=500, detail="Failed to get Conversation")

    image_url: str = ""

    if conv.type == ConversationType.pair:
        other = session.get(User, get_other_pair_conv_member(conversation_id, user, session).user_id)
        image_url = other.profile.image_url
        conv.name = other.profile.full_name

    return_conversation: t_conversation  = t_conversation  (id=conv.id,
                            name=conv.name,
                            type=conv.type,
                            image=image_url,
                            updated_at=conv.updated_at,
                            lastMessage=last_message,
                            unreadCount=unreadCount,
                            isBlockedUser=conv_membership.is_blocked,
                            members = [])

    for member in conv.members:
        other_user : User = get_user_by_id(session, member.user_id)
        member_info: t_messageMember = t_messageMember(id=member.user_id, full_name=other_user.profile.full_name, img=other_user.profile.image_url  , isBlocked=member.is_blocked)        
        return_conversation.members.append(member_info)
    
    return return_conversation


def delete_conversation(conversation_id: str, session: Session):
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



def fetch_conversations(user: User, session: Session) -> list[t_conversation] :
    convs: list[t_conversation] = []
    conv_ids : list[str] = []

    try:
        conv_ids : list[str] = session.exec(select(ConversationMember.conversation_id).where(ConversationMember.user_id == user.id)).all()
    except:
        raise HTTPException(status_code=500, detail="failed to fetch conversations IDs")

    for id in conv_ids:
        ss = get_conversation(id, session, user)
        convs.append(ss)
    return convs



def get_unread_conv_count(user: CurrentUser, session: sessionDeps) -> int :
    return len(session.exec(select(Conversation)
                         .join(ConversationMember, ConversationMember.conversation_id == Conversation.id)
                         .join(Message, Message.conversation_id == Conversation.id)
                         .where(ConversationMember.user_id == user.id, 
                                ConversationMember.last_read_at < Conversation.created_at, 
                                Message.sender_id != user.id)
                         .distinct()
                         ).all())

# ------------ ConversationMember ----------------------------


def add_new_member_to_group(user_id: str, conversation_id : str, session: sessionDeps):
    user = session.get(User, user_id)
    if not user:
        raise ValueError("User Not Found")
    conv = session.get(Conversation, conversation_id);
    if not conv:
        raise ValueError("Conversation Not Found")

    try:
        create_conversation_member(ConversationMemberCreate(user_id=user_id, conversation_id=conversation_id), session)
    except:
        raise ValueError("Failed to regiser Conversation Member")


def remove_user_from_conversation(conversation_id: str, user_id: str, session:sessionDeps):
    conv: Conversation = session.get(Conversation, conversation_id)
    if not conv:
        raise ValueError("Conversation Not Found")

    member: ConversationMember = session.exec(select(ConversationMember).where(ConversationMember.user_id == user_id, ConversationMember.conversation_id == conversation_id)).first()
    if not member:
        raise ValueError("User is not a member")

    session.delete(member)
    session.commit()
    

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


def patch_last_read_at(conversation_id: str, user: User, session: Session):
    conv: Conversation = session.get(Conversation, conversation_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation Not Found")
    if not is_conversation_member(conversation_id, session, user):
        raise HTTPException(status_code=403, detail="User is not a Member")
    try:
        session.exec(update(ConversationMember).where(ConversationMember.conversation_id == conversation_id, ConversationMember.user_id == user.id).values(last_read_at=datetime.now()))
        session.commit()
    except:
        raise HTTPException(status_code=500, detail="failed to set last_read_at")


def block_unblock_user(session: Session, user: User, conversation_id:str, target_id:str)-> bool :
    if target_id == user.id:
        raise HTTPException(status_code=400, detail="can't patch your self")
    
    conv: Conversation = session.get(Conversation, conversation_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation Not Found")
    
    target_user = session.get(User, target_id)
    if not target_user:
        raise HTTPException(status_code=404, detail="User Not Found")

    target_member = session.exec(select(ConversationMember).where(ConversationMember.conversation_id == conversation_id, ConversationMember.user_id == target_id)).one()
    if not target_member:
        raise HTTPException(status_code=403, detail="Member Not Found")

    target_member.is_blocked = not target_member.is_blocked
    session.add(target_member)
    session.commit()
    session.refresh(target_member)
    
    return target_member.is_blocked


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


    try:
        session.add(msg)
        session.commit()
        session.refresh(msg)

        session.exec(update(Conversation).where(Conversation.id == conv.id).values(updated_at = datetime.now()))
    except:
        session.rollback()
        raise HTTPException(status_code=500, detail="Failed to register Message")

    

    return MessageRead.model_validate(msg, update={"status":"sent"})



def get_messages(conversation_id: str, index: int, session: Session, user: User)-> list[MessageRead] :

    conv = session.get(Conversation, conversation_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation Not Found")

    if not is_conversation_member(conversation_id, session, user):
        raise HTTPException(status_code=403, detail="You are not a member of this conversation")

    messages: list[Message] = session.exec(
                                    select(Message)
                                    .where(Message.conversation_id == conversation_id)
                                    .order_by(Message.created_at.desc())
                                    .offset((index - 1) * 10)
                                    .limit(10)).all()


    if not messages:
        return []

    messages_reversed = messages[::-1]
    
    return [
        MessageRead.model_validate(msg)
        for msg in messages_reversed
    ]



#-------- Utils ----------------------------------------------

def is_conversation_member(conversation_id: str, session:sessionDeps, user:CurrentUser):
    member = session.exec(select(ConversationMember)
                        .where(
                            ConversationMember.conversation_id == conversation_id, 
                            ConversationMember.user_id == user.id
                            )).one()
    if not member or member.is_blocked:
        return False
    return True


def does_conversation_exist_between_pair(otherUserId: str, user: CurrentUser, session: sessionDeps) ->  str:
    return session.exec(select(ConversationMember.conversation_id)
                       .join(Conversation)
                       .where(Conversation.type == ConversationType.pair, 
                              ConversationMember.user_id.in_([otherUserId, user.id]))
                       .group_by(ConversationMember.conversation_id)
                        .having(
                            func.count(func.distinct(ConversationMember.user_id)) == 2
                        )).first()


def get_other_pair_conv_member(conversation_id: str, user: CurrentUser, session: sessionDeps):
    conv : Conversation = session.get(Conversation, conversation_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation Not Found")
    if len(conv.members) != 2:
        raise HTTPException(status_code=500, detail="Conversation Members Count is not right")
    other_member = [member for member in conv.members if member.user_id != user.id]
    return other_member.pop()


def get_my_conversation_membership(conversation_id: str, user: CurrentUser, session: sessionDeps) -> ConversationMember:
    conv = session.get(Conversation, conversation_id)
    if not conv:
        return None

    return session.exec(select(ConversationMember)
                        .where(ConversationMember.conversation_id == conversation_id, 
                               ConversationMember.user_id == user.id)
                        ).first()


# def does_trip_have_conversation(trip_id: str, session: sessionDeps, user: CurrentUser):
#     try:
#         trip: Trip = get_trip_by_id(session, trip_id, user)
        
#     except ValueError as e:
#         return False

# ----------------- all ------------------ there is no net !!!!!!!!!!!!!!!! 

