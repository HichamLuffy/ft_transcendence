from fastapi import APIRouter, Depends
from app.models import UserRead, Token
from dependencies import sessionDeps
from typing import Annotated
from fastapi.security import OAuth2PasswordRequestForm



router = APIRouter(prefix="/auth", tags=["auth"])




@router.post("/login", response_model=Token)
def login(session: sessionDeps, 
        form_data: Annotated[OAuth2PasswordRequestForm, Depends()]):
    """
        get access token for future requests
    """
    

