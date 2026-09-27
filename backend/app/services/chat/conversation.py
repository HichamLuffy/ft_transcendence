from app.models.chat.conversation import ConversationPairCreate, Conversation, t_conversation, ConversationType
from app.dependencies import sessionDeps
from app.models.chat.conversation_member import ConversationMember, ConversationMemberCreate, ConversationMemberRead
from fastapi import HTTPException
from app.dependencies import CurrentUser
from app.models.chat.message import Message, MessageCreate, MessageRead
from app.models.chat.message_state import MessageState, MessageStateCreate, MessageStateRead
from sqlmodel import select, update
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


# Message State ------------------------------------

def create_msg_state(payload: MessageStateCreate, conversation_id: str, session: sessionDeps, user: CurrentUser) :
    members = session.get(Conversation, conversation_id).members

    
    if members is None:
        raise ValueError("Conversation has no members")
    
    for member in members:
        if member.user_id == user.id:
            continue
        state = MessageState.model_validate(payload, update={"user_id": member.user_id})
        session.add(state)
        session.commit()
        session.refresh(state)
        print("\033[31m***************Message state created****************\033[0m", state)
        if not state:
            raise ValueError("Failed to register MessageState")


def get_message_state(message_id: str, session: sessionDeps, user:CurrentUser):
    msg = session.get(Message, message_id)
    if not msg:
        raise HTTPException(status_code=404, detail="Message Not Found")
    state: MessageState = session.exec(select(MessageState)
                         .where(MessageState.message_id == message_id)
                        ).first()

    
    print("\033[32m>>>>>>>>>>>>>>>>>>>>>>\033[0m", state)
    if state.read_at:
        return "read"
    if state.delivered_at:
        return "deliver"
    return "sent"

def create_message(payload: MessageCreate, session: sessionDeps, user: CurrentUser) -> MessageRead :

    conv = session.get(Conversation, payload.conversation_id)
    if not conv:
        raise ValueError("Conversation Not Found")
    
    if not is_conversation_member(payload.conversation_id, session, user):
        raise ValueError("User is not member of the conversation")

    msg = Message.model_validate(payload, update={"sender_id":user.id})

    if not msg:
        raise ValueError("Failed to register Message")

    session.add(msg)
    session.commit()
    session.refresh(msg)

    if not msg:
        raise ValueError("Failed to register Message")

    create_msg_state(MessageStateCreate(message_id=msg.id), msg.conversation_id, session, user)
    return MessageRead.model_validate(msg, update={"status":"sent"})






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





def update_message_state(conversation_id: str, state: str, session: sessionDeps, user: CurrentUser):
    conv = session.get(Conversation, conversation_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation Not Found")
    # states: list[MessageState] = select(MessageState).join(Message).where(MessageState.user_id == user.id, 
    #                                                   Message.conversation_id == conversation_id, 
    #                                                    state == "read" if MessageState.read_at.is_(None) else MessageState.deliverd_at == None
    #                                                   ).all()



    if state == "read":
        query = update(MessageState).where(MessageState.user_id == user.id,
                                                     Message.conversation_id == conversation_id,

                                                     MessageState.read_at.is_(None)).values(read_at=func.now())
    else:
        query = update(MessageState).where(MessageState.user_id == user.id,
                                                             Message.conversation_id == conversation_id,
                                                             MessageState.delivered_at.is_(None)).values(delivered_at=func.now()) 

    session.exec(query)
    session.commit()

    return "ok"



def get_messages(conversation_id: str, session: sessionDeps, user:CurrentUser)-> list[MessageRead] :
    # conv = session.get(Conversation, conversation_id)


    messages = session.exec(select(Message).where(Message.conversation_id == conversation_id)).all()

    if not messages:
        raise ValueError("Conversation Not Found")

    return [
        MessageRead.model_validate(msg, update={"status":get_message_state(msg.id, session, user)})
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
    


def get_conversation(id: str, session: sessionDeps, user: CurrentUser):
    conv = session.get(Conversation, id)

    if not conv:
        raise HTTPException(status_code=404, detail="Conversation Not found")

    lastMessage = session.exec(select(Message.content)
                                            .where(Message.conversation_id == conv.id)
                                            .order_by(Message.created_at.desc())
                                            .limit(1)).first()


    unreadCount = len(session.exec(select(MessageState.message_id)
                                    .join(Message)
                                    .where(MessageState.user_id == user.id, 
                                            MessageState.read_at == None, 
                                            Message.conversation_id == conv.id)
                                    ).all())

    members: list[str] = []

    for member in conv.members:
        if (member.user_id != user.id):
            members.append(member.user_id) 
    if conv.type == ConversationType.pair:
        conv.name = session.get(User, members[0]).profile.full_name # what if conversation contains one memeber or no members ?

    data: t_conversation = t_conversation  (id=conv.id,
                                            name=conv.name,
                                            type=conv.type,
                                            image="makaynch",
                                            lastMessage=lastMessage,
                                            unreadCount=unreadCount,
                                            members=members )
    
    return data



def fetch_conversation_ids(user: CurrentUser, session: sessionDeps):
    return session.exec(select(ConversationMember.conversation_id).where(ConversationMember.user_id == user.id))

        
