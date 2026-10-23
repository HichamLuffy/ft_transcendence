
from sqlmodel import Session
from app.models.user import User

def get_api_key(session: Session, user: User):
    return ""

def create_api_key(session: Session, user: User):
    return "this is Api Key"
