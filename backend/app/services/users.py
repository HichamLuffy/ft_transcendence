

from sqlmodel import Session, select

from app.models import UserRead, User, UserCreate, UserProfile

from app.core.security import hash_password, verify_password


def get_user_by_email(session: Session, email: str) -> User | None:
    query = select(User).where(User.email == email)
    user = session.exec(query).first()
    return user


def create_user(session: Session, user: UserCreate):
    db_user = User.model_validate(
        user,
        update={
            "password_hash": hash_password(user.password),
            "username": user.email
            }
    )

    db_profile = UserProfile(full_name=user.full_name, user=db_user)

    session.add(db_user)
    session.add(db_profile)
    
    session.commit()
    session.refresh(db_user)
    return db_user


DUMMY_HASH = "42277ef5fe0bc17ebe841be7054c1bb4e9d28c10c6d7b34b9e15e67b8d699208"

def authenticate(session: Session, email: str, password: str):
    user = get_user_by_email(session, email)

    if user == None:
        verify_password(password, DUMMY_HASH)
        return None
    valid, new_hash = verify_password(password, user.password_hash)

    if not valid: return None

    if new_hash:
        user.password_hash = new_hash
        session.add(user)
        session.commit()
        session.refresh(user)
    return user





        
