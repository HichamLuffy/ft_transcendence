from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks, Body, Response, Cookie
from app.models import UserRead, Token, ResetPassword
from app.dependencies import sessionDeps
from typing import Annotated
from fastapi.security import OAuth2PasswordRequestForm
import app.services.users as crud
from datetime import timedelta
from pydantic import EmailStr
from app.utils.api_response import APIResponse

from app.core.config import JWT_EXPIRES_IN_MINUTES, FRONTEND_URL
from app.core.security import generate_jwt_token
from app.services.email import send_email, compose_html

from sqlmodel import SQLModel

from google.auth.exceptions import GoogleAuthError

router = APIRouter(prefix="/auth", tags=["Authentication/Authorization"], include_in_schema=False)



@router.post("/login", response_model=Token)
def login(session: sessionDeps, 
          response: Response,
        form_data: Annotated[OAuth2PasswordRequestForm, Depends()]):
    """
     This will not return APIResponse since swagger ui does not know how to find token.
    """

    user = crud.authenticate(session, email=form_data.username, password=form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="invalid email or password"
        )

    access_token_expires = timedelta(minutes=10 if user.settings.active_otp else JWT_EXPIRES_IN_MINUTES)
       
    access_token=generate_jwt_token(user_id=user.id, 
                                        expires_in=access_token_expires,
                                        need_otp=user.settings.active_otp)

    response.set_cookie(
        key="access_token",
        value=access_token,
        samesite="lax",
        httponly=True,
        secure=True,
        max_age=access_token_expires.seconds,
        path="/"
    )

    return Token(access_token=access_token)
    
    

class GoogleAuthRes(SQLModel):
    is_new_user: bool    

@router.post("/google", response_model=APIResponse[GoogleAuthRes])
def google_auth(session: sessionDeps, response: Response,  credential: Annotated[str, Body(embed=True)]):
    try:
        user, is_new_user = crud.login_with_google(session, credential)
    except (ValueError, GoogleAuthError) as e:
        raise HTTPException(status_code=400, detail=str(e))
    
    
    access_token_expires = timedelta(minutes=JWT_EXPIRES_IN_MINUTES)
    
    access_token=generate_jwt_token(user_id=user.id, expires_in=access_token_expires)

    response.set_cookie(
        key="access_token",
        value=access_token,
        samesite="lax",
        httponly=True,
        secure=True,
        max_age=int(access_token_expires.total_seconds()),
        path="/"
    )
    return APIResponse(message="google login is successfull", data=GoogleAuthRes(is_new_user=is_new_user))
    



class EmailBody(SQLModel):
    email: EmailStr


@router.post("/forgot-password")
def forgot_password(bg_task: BackgroundTasks, session: sessionDeps,
                   email: Annotated[EmailBody, Body()]
                   ):
    user = crud.get_user_by_email(session, email.email)

    if user and not user.google_id:
        token = crud.create_reset_token(session, user.id)

        reset_url = f"{FRONTEND_URL}/auth/new-password?token={token}"

        bg_task.add_task(
            send_email,
            to=user.email, # type: ignore
            subject="Reset your password",
            body="",
            html=compose_html("reset-password.html",
                              {"username": user.profile.full_name, "reset_url": reset_url})
        )
    return APIResponse(
        message="if an email exist we have sent an email"
    )


@router.post("/reset-password")
def reset_password(session: sessionDeps, req: Annotated[ResetPassword, Body()]):
    try:
        crud.reset_password(session, req)
    except ValueError as  e:
        raise HTTPException(status_code=400, detail=str(e))

    return APIResponse(
            message="password updated"
    )



@router.get("/token")
def get_access_token(access_token: Annotated[str | None, Cookie()]):
    return Token(access_token=access_token or "Not Authorized")


        








    

