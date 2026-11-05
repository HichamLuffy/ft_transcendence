import datetime
from typing import Annotated

from fastapi import Depends, HTTPException, Request, Header
from pydantic import ValidationError
from sqlmodel import SQLModel
from fastapi.security import OAuth2PasswordBearer
from sqlmodel import Session
from app.database.db import engine
import jwt 
from jwt.exceptions import InvalidTokenError
from app.core.config import JWT_SECRET_KEY, JWT_GENERATION_ALG
from app.models import User
from app.models.public_api import PublicApi
from app.services.public_api import validate_api_key



def get_db():
    with Session(engine) as session:
        yield session

sessionDeps = Annotated[Session, Depends(get_db)]


def get_token(request: Request, header_token: Annotated[str | None, Depends(OAuth2PasswordBearer(tokenUrl="/api/auth/login", auto_error=False))]):
    cookie = request.cookies.get("access_token")
    token = cookie or header_token

    if not token:
        raise HTTPException(
                status_code=401,
                detail="Request rejected: missing token"
            )
    return token

tokenDeps = Annotated[str, Depends(get_token)]


def get_token_no_raise(request: Request, header_token: Annotated[str | None, Depends(OAuth2PasswordBearer(tokenUrl="/api/auth/login", auto_error=False))]):
    cookie = request.cookies.get("access_token")
    token = cookie or header_token
    return token

optionalTokenDeps = Annotated[str | None, Depends(get_token_no_raise)]
    


def get_current_user(session: sessionDeps, token: tokenDeps):
    try:
        decoded_jwt = jwt.decode(
            token,
            JWT_SECRET_KEY, # type: ignore
            algorithms=[JWT_GENERATION_ALG]
        )
        user_id = decoded_jwt.get("sub")
        need_otp = decoded_jwt.get("otp")
    except (InvalidTokenError, ValidationError): #TODO remove () for more upgraded python3
        raise HTTPException(
            status_code=401,
            detail="Request rejected: invalid token"
        )
    if need_otp:
        raise HTTPException(
            status_code=401,
            detail="Request rejected: otp not fullfilled"
        )
    user = session.get(User, user_id)


    if not user:
        raise HTTPException(
                    status_code=401,
                    detail="Unauthorized Request [user]"
                )
    user.profile.last_seen = datetime.datetime.now()
    session.add(user.profile)
    session.commit()

    return user

CurrentUser = Annotated[User, Depends(get_current_user)]




class SelfUser(SQLModel):
    user: User
    need_otp: bool = False


def self_user_with_metadata(session: sessionDeps, token: tokenDeps):
    try:
        
        decoded_jwt = jwt.decode(
            token,
            JWT_SECRET_KEY, # type: ignore
            algorithms=[JWT_GENERATION_ALG]
        )
        user_id = decoded_jwt.get("sub")
        need_otp = decoded_jwt.get("otp") or False
    except (InvalidTokenError, ValidationError): #TODO remove () for more upgraded python3
        raise HTTPException(
            status_code=401,
            detail="Request rejected: invalid token"
        )
    
    user = session.get(User, user_id)

    if not user:
        raise HTTPException(
                    status_code=401,
                    detail="Unauthorized Request [user]"
                )
    
    return SelfUser(user=user, need_otp=need_otp)
    




CurrentUserSelf = Annotated[SelfUser, Depends(self_user_with_metadata)]



def get_current_user_api(session: sessionDeps, token: optionalTokenDeps, x_api_key: Annotated[str | None, Header(description="don't have a key: get one from your profile -> Edit Profile")] = None):
    if token:

        try:
            decoded_jwt = jwt.decode(
                token,
                JWT_SECRET_KEY, # type: ignore
                algorithms=[JWT_GENERATION_ALG]
            )
            user_id = decoded_jwt.get("sub")
            need_otp = decoded_jwt.get("otp")
        except (InvalidTokenError, ValidationError): #TODO remove () for more upgraded python3
            raise HTTPException(
                status_code=401,
                detail="Request rejected: invalid token"
            )
        if need_otp:
            raise HTTPException(
                status_code=401,
                detail="Request rejected: otp not fullfilled"
            )
        user = session.get(User, user_id)
        if not user:
            raise HTTPException(
                        status_code=401,
                        detail="Unauthorized Request [user]"
                    )
    elif x_api_key:
        user = validate_api_key(session, x_api_key)
        
    else:
        raise HTTPException(
                        status_code=401,
                        detail="Request rejected: invalid token"
                    )

    return user

CurrentUserAllowAPI = Annotated[User, Depends(get_current_user_api)]


    





