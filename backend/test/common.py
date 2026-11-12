
from app.models.user import User, UserProfile
from app.models.friendship import Friendship
from app.services.chat.conversation import create_pair_conversation
from sqlmodel import Session
from fastapi.testclient import TestClient
from app.core.security import generate_jwt_token
from app.services.friends import get_relation_between

def create_user(session: Session, client: TestClient = None, bad_jwt:bool = False, email:str = "example@aa.aa", full_name: str = "full name" ):
    user = User(
        email=email,
        password_hash="hashed-password",
        full_name="Test User",
    )

    user.profile = UserProfile(full_name=full_name)

    session.add(user)
    session.commit()
    session.refresh(user)

    user_id = "bad id"
    if not bad_jwt:
        user_id = user.id
        
    token = generate_jwt_token(user_id)
    if client: 
        client.cookies.set("access_token", token)

    return user



def make_friends(session:Session, u_1:User, u_2:User):
    r = Friendship(requester=u_1, 
                   addresse=u_2, 
                   status='accepted', 
                    conversation_id=create_pair_conversation(target_id=u_2.id, session=session, user_id=u_1.id).id)

    session.add(r)
    session.commit()

    return r.conversation_id
     