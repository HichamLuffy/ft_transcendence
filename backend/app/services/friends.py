
from sqlmodel import Session, select, col
from sqlalchemy import or_, and_
from app.models import User, Friendship
from app.services.users import get_user_by_id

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


def send_request(session: Session, user: User, addresse: str):

    if user.id == addresse:
        raise ValueError("You can't friend yourself")

    if not get_user_by_id(session, addresse):
        raise ValueError("No such user")

    relation = get_relation_between(session, user.id, addresse)

    if not relation:
        relation = Friendship(
            requester_id=user.id,
            addresse_id=addresse
        )
    elif relation.status == "accepted":
        raise ValueError("Already friends")
    elif relation.requester_id == user.id:
        raise ValueError("Already requested this user")
    else:
        relation.status = "accepted" # type: ignore

    session.add(relation)
    session.commit()
    session.refresh(relation)
    return relation
