from typing import Annotated

from fastapi import Depends, HTTPException
from pydantic import ValidationError

from fastapi.security import OAuth2PasswordBearer
from sqlmodel import Session
from app.database.db import engine
import jwt 
from jwt.exceptions import InvalidTokenError
from app.core.config import JWT_SECRET_KEY, JWT_GENERATION_ALG
from app.models import User

def get_db():
    with Session(engine) as session:
        yield session

sessionDeps = Annotated[Session, Depends(get_db)]
tokenDeps = Annotated[str, Depends(
    OAuth2PasswordBearer(tokenUrl="/auth/login")
    )]


def get_current_user(session: sessionDeps, token: tokenDeps):
    print("token" + token)
    try:
        decoded_jwt = jwt.decode(
            token,
            JWT_SECRET_KEY,
            algorithms=[JWT_GENERATION_ALG]
        )
        user_id = decoded_jwt.get("sub")
    except (InvalidTokenError, ValidationError): #TODO remove () for more upgraded python3
        raise HTTPException(
            status_code=403,
            detail="Unauthorized Request 1"
        )
    user = session.get(User, user_id)

    if not user:
        raise HTTPException(
                    status_code=403,
                    detail="Unauthorized Request"
                )
    return user

CurrentUser = Annotated[User, Depends(get_current_user)]
    





