from fastapi import APIRouter, HTTPException
from sqlmodel import SQLModel
from app.models import UserCreate, UserRead

from app.dependencies import sessionDeps, CurrentUser


import app.services.users as crud
from app.utils.api_response import APIResponse
router = APIRouter(prefix="/users", tags=["users"])


@router.post("/register", response_model=APIResponse[UserRead])
def register_user(session: sessionDeps, user_in: UserCreate):
    u = crud.get_user_by_email(session, user_in.email)
    if u:
        raise HTTPException(
            status_code=400,
            detail="this email is already in use"
        )

    user = crud.create_user(session, user_in)
    return APIResponse(
        success=True,
        data=UserRead.model_validate(user),
        message="user created!"
    )


@router.get("/me", response_model=UserRead)
def get_my_profile(session: sessionDeps, user: CurrentUser):
    return UserRead.model_validate(user)


# @router.patch("/me")
# def update_profile()

