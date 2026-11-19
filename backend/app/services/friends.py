
from datetime import datetime, timezone, timedelta

from sqlmodel import Session, select, col
from sqlalchemy import or_, and_
from app.models.user import User
from app.models.friendship import FriendshipStatus, Friendship, FriendshipItem
from app.services.users import get_user_by_id
from sqlalchemy.orm import selectinload
from typing import Literal

from app.services.chat.conversation import create_pair_conversation, delete_conversation

def get_relation_between(session: Session, id1: str, id2: str):
    query = select(Friendship).where(
        or_(
            and_(
                col(Friendship.requester_id) == id1,
                col(Friendship.addresse_id) == id2,
            ),
            and_(
                col(Friendship.requester_id) == id2,
                col(Friendship.addresse_id) == id1,
            )
        )
    )
    return session.exec(query).first()



def get_user_frienships(session: Session, id: str, status: FriendshipStatus | None = None):
    query = select(Friendship).where(
        or_(
            col(Friendship.requester_id) == id,
            col(Friendship.addresse_id) == id
        )
    ).options(
        selectinload(Friendship.requester).selectinload(User.profile), # type: ignore
        selectinload(Friendship.addresse).selectinload(User.profile) # type: ignore
    )

    if status:
        query = query.where(Friendship.status == status)

    return session.exec(statement=query).all()

def send_request(session: Session, user: User, addresse: str):

    if user.id == addresse:
        raise ValueError("You can't friend yourself")

    if not get_user_by_id(session, addresse):
        raise ValueError("No such user")

    relation = get_relation_between(session, user.id, addresse)

    if not relation:
        new = True
        relation = Friendship(
            requester_id=user.id,
            addresse_id=addresse
        )
    elif relation.status == "accepted":
        raise ValueError("Already friends")
    elif relation.requester_id == user.id:
        raise ValueError("Already requested this user")
    else:
        new = False
        relation.status = "accepted" # type: ignore
        conv = create_pair_conversation(relation.addresse_id, session, relation.requester_id)
        relation.conversation_id = conv.id

    session.add(relation)

    from app.services.notifications.notification_services import create_new_notification, NotificationBase, NotificationType
    if new:
        create_new_notification(NotificationBase(title="New friend request", body=f"{user.profile.full_name} want's to be your friend", reference_id=user.id, type_enum=NotificationType.FRIEND), session, addresse)
    else:
        create_new_notification(NotificationBase(title="You are now friends", body=f"{user.profile.full_name} is now your friend", reference_id=user.id, type_enum=NotificationType.SYSTEM), session, addresse)
        create_new_notification(NotificationBase(title="You are now friends", body=f"{relation.addresse.profile.full_name} is now your friend", reference_id=addresse, type_enum=NotificationType.SYSTEM), session, user.id)
    session.commit()
    session.refresh(relation)
    return relation


def get_my_friends(session: Session, id: str, online_only: bool = False):

    friendships = get_user_frienships(session, id, FriendshipStatus.ACCEPTED)

    res = []

    now = datetime.now(timezone.utc)

    for f in friendships:
    
        friend = f.addresse if f.requester_id == id else f.requester

        if online_only:
            last_seen = friend.profile.last_seen
            if not last_seen:
                continue
            if last_seen.tzinfo is None:
                last_seen = last_seen.replace(tzinfo=timezone.utc)
            if now - last_seen > timedelta(minutes=5):
                continue   


        res.append(
            FriendshipItem(
                full_name=friend.profile.full_name,
                image_url=friend.profile.image_url,
                friend_id=friend.id,
                id=f.id
            )
        )

    return res


def get_requests(session: Session, id: str, dir: Literal["incoming", "outgoing"]):
    id_field = Friendship.addresse_id if dir == "incoming" else Friendship.requester_id   


    query = select(Friendship).where(
        id_field == id,
        Friendship.status == FriendshipStatus.PENDING
    ).options(
        selectinload(Friendship.addresse).selectinload(User.profile), # type: ignore
        selectinload(Friendship.requester).selectinload(User.profile) # type: ignore
    )

    friendships = session.exec(query).all()

    res = []

    for f in friendships:
        friend = f.requester if f.addresse_id == id else f.addresse

        res.append(
                FriendshipItem(
                id=f.id,
                full_name=friend.profile.full_name,
                image_url=friend.profile.image_url,
                friend_id=friend.id
                )
        )
    return res


def delete_friendship(session: Session, user_id: str, friendship_id: int):
    friendship = session.get(Friendship, friendship_id)

    if not friendship:
        raise ValueError("No such friendship")

    if friendship.addresse_id != user_id and friendship.requester_id != user_id:
        raise ValueError("The frienship does not belong to you")

    if friendship.conversation_id:
        delete_conversation(friendship.conversation_id, session)


    session.delete(friendship)
    session.commit()
    return friendship


