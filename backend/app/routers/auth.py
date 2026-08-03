from fastapi import APIRouter, Depends, HTTPException, status
from app.models import UserRead, Token
from app.dependencies import sessionDeps
from typing import Annotated
from fastapi.security import OAuth2PasswordRequestForm
import app.services.users as crud
from datetime import timedelta

from app.core.config import JWT_EXPIRES_IN_MINUTES
from app.core.security import generate_jwt_token

router = APIRouter(prefix="/auth", tags=["auth"])




@router.post("/login", response_model=Token)
def login(session: sessionDeps, 
        form_data: Annotated[OAuth2PasswordRequestForm, Depends()]):

    user = crud.authenticate(session, email=form_data.username, password=form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="invalid email or password"
        )

    access_token_expires = timedelta(minutes=JWT_EXPIRES_IN_MINUTES)

    return Token(
        access_token=generate_jwt_token(user_id=user.id, expires_in=access_token_expires)
    )



    

