

from sqlmodel import Session, select

from app.models import UserRead, User, UserCreate, UserProfile

from app.core.security import hash_password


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
