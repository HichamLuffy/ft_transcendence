from fastapi import APIRouter, HTTPException, Form, Depends, File, UploadFile
from sqlmodel import SQLModel
from app.models import UserCreate, UserRead, ProfileUpdate, UserProfile
from pydantic import Field
from app.dependencies import sessionDeps, CurrentUser 
import app.services.users as crud
from app.utils.api_response import APIResponse
from typing import Annotated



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






def profile_update_parser(
        full_name: Annotated[str | None, Form()] = None,
        bio: Annotated[str | None, Form()] = None,
        country: Annotated[str|None, Form()] = None
        ):
    return ProfileUpdate(full_name=full_name, bio=bio, country=country)


@router.patch("/me", response_model=APIResponse[UserProfile])
async def update_profile(session: sessionDeps, user: CurrentUser,
                   payload: Annotated[ProfileUpdate, Depends(profile_update_parser)],
                   image: Annotated[UploadFile | None, File()] = None):
    try:
        updated_profile = await crud.update_profile(session, user, payload, image)
        return APIResponse(
            data=updated_profile,
            message="profile updated seccessfully"
        )
    except ValueError as e :
        raise HTTPException(
            status_code=400,
            detail=str(e)
        )
    
