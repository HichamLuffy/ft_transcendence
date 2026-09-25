from app.models.chat.conversation import ConversationPairCreate, Conversation, ConversationRead, ConversationType
from app.dependencies import sessionDeps
from app.models.chat.conversation_member import ConversationMember, ConversationMemberCreate, ConversationMemberRead
from fastapi import HTTPException
from app.dependencies import CurrentUser
from app.models.chat.message import Message, MessageCreate, MessageRead
from app.models.chat.message_state import MessageState, MessageStateCreate
from sqlmodel import select
from app.models.user import User
from sqlalchemy import func

def create_pair_conversation(payload: ConversationPairCreate, session: sessionDeps, user: CurrentUser):



    conv = Conversation()

    session.add(conv)
    session.commit()
    session.refresh(conv)

    if not conv:
        raise ValueError("Failed to register conversation")


    try:
        create_conversation_member(ConversationMemberCreate(user_id=payload.receiver, conversation_id=conv.id), session)
        create_conversation_member(ConversationMemberCreate(user_id=user.id, conversation_id=conv.id), session)
    except ValueError as e:
        delete_conversation(conv.id, session)
        raise e

    create_message(MessageCreate(conversation_id=conv.id, sender_id=user.id, content=payload.init_msg), session, user)

    return conv



def create_conversation_member(payload: ConversationMemberCreate, session: sessionDeps) -> ConversationMember :

    user = session.get(User, payload.user_id)
    # print (user, "<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<")
    if not user:
        raise ValueError("Failed to register ConversationMember '"+ payload.user_id)

    member = ConversationMember.model_validate(payload)

    session.add(member)
    session.commit()
    session.refresh(member)

    if not member:
        raise ValueError("Failed to register ConversationMember '"+ payload.user_id)
    
    return member


def create_message(payload: MessageCreate, session: sessionDeps, user: CurrentUser) :

    if not is_conversation_member(payload.conversation_id,session, user):
        raise ValueError("User is not member of the conversation")

    msg = Message.model_validate(payload, update={"sender_id":user.id})

    session.add(msg)
    session.commit()
    session.refresh(msg)

    if not msg:
        raise ValueError("Failed to register Message")

    create_msg_state(MessageStateCreate(message_id=msg.id), msg.conversation_id, session)



def create_msg_state(payload: MessageStateCreate, conversation_id: str, session: sessionDeps) :
    members = session.get(Conversation, conversation_id).members

    if members is None:
        raise ValueError("Conversation has no members")
    
    for member in members:
        state = MessageState.model_validate(payload, update={"user_id": member.user_id})
        session.add(state)
        session.commit()
        session.refresh(state)
        if not state:
            raise ValueError("Failed to register MessageState")




def delete_conversation(conversation_id: str, session: sessionDeps):
    conv = session.get(Conversation, conversation_id)

    if conv is None:
        raise ValueError("Conversation Not Found")

    for msg in conv.messages:
        for state in msg.state:
            session.delete(state)
        session.delete(msg)

    for member in conv.members:
        session.delete(member)

    session.delete(conv)

    session.commit()


def get_messages(conversation_id: str, session: sessionDeps)-> list[MessageRead] :
    # conv = session.get(Conversation, conversation_id)


    messages = session.exec(select(Message).where(Conversation.id == conversation_id)).all()

    if messages is None:
        raise ValueError("Conversation Not Found")

    return [
        MessageRead.model_validate(msg)
        for msg in messages
    ]


def is_conversation_member(conversation_id: str, session:sessionDeps, user:CurrentUser):
    return session.exec(select(ConversationMember)
                        .where(
                            ConversationMember.conversation_id == conversation_id, 
                            ConversationMember.user_id == user.id
                            ))


def does_conversation_exist_between_pair(otherUserId: str, user: CurrentUser, session: sessionDeps):
    return session.exec(select(ConversationMember.conversation_id)
                       .join(Conversation)
                       .where(Conversation.type == ConversationType.pair, 
                              ConversationMember.user_id.in_([otherUserId, user.id]))
                       .group_by(ConversationMember.conversation_id)
                        .having(
                            func.count(func.distinct(ConversationMember.user_id)) == 2
                        )).first()
    
    print(">>>>>>>>>>>>>>>>>>>[", res.first(), "]<<<<<<<<<<<<<<<<<<<<<<<<<<")