
import hashlib
import secrets

from fastapi import HTTPException
from sqlmodel import Session, select
from app.models.user import User
from app.models.public_api import PublicApi
from datetime import datetime, timezone



def get_api_key(session: Session, user: User)-> PublicApi:
    api = session.get(PublicApi, user.id)
    if not api:
        raise HTTPException(status_code=404, detail="user have no api Key")
    return api


def gen_key():
    return secrets.token_urlsafe(64)

def hash_key(key: str) -> str:
    return hashlib.sha256(key.encode()).hexdigest()



def create_api_key(session: Session, user: User) -> str:

    key:str = gen_key()
    hashed_key:str = hash_key(key)
    
    api = session.get(PublicApi, user.id)
    
    if not api:
        api: PublicApi = PublicApi(user_id=user.id, hash_key=hashed_key)
    else :
        api.hash_key = hashed_key
        api.last_used_at = None
        api.created_at = datetime.now(timezone.utc)

    try:
        session.add(api)
        session.commit()
    except Exception :
        session.rollback()
        raise HTTPException(status_code=500, detail="failed to regenerate new api key")
    return key



def validate_api_key(session:Session, x_api_key: str) -> str :
    hashed_key = hash_key(x_api_key)

    api: PublicApi = session.exec(select(PublicApi).where(PublicApi.hash_key == hashed_key)).first()

    if not api :
        raise HTTPException(status_code=401, detail="Api key not valid")

    #
    if api.last_used_at and (datetime.now(timezone.utc) - api.last_used_at).total_seconds() < 1:
        raise HTTPException(status_code=429, detail="Too Many Requests")


    api.last_used_at = datetime.now(timezone.utc)
    try:
        session.add(api)
        session.commit()
    except:
        session.rollback()
        raise HTTPException(status_code=500, detail="reset last_used_at")
    return api.user


def delete_api_key(session: Session, user:User):
    api = session.get(PublicApi, user.id)
    if not api:
        raise HTTPException(status_code=404, detail="user have no api Key")

    try:
        api.hash_key = ""
        session.add(api)
        session.commit()
    except Exception :
        session.rollback()
        raise HTTPException(status_code=500, detail="failed to delete api key")