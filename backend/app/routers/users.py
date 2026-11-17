from fastapi import APIRouter, HTTPException, Form, Depends, File, UploadFile, Query, Response, Body, BackgroundTasks, Request, Response
from sqlmodel import SQLModel
from app.models.user import UserCreate, UserRead, ProfileUpdate, UserProfile, UserProfileBase, ProfileOut, SelfPofileRead, TravelStyle, OTP
from pydantic import Field, ValidationError
from app.dependencies import sessionDeps, CurrentUser , CurrentUserSelf, CurrentUserAllowAPI
import app.services.users as crud
from app.services.friends import get_relation_between
from app.utils.api_response import APIResponse
from typing import Annotated, Sequence
from datetime import timedelta, datetime
from app.core.config import JWT_EXPIRES_IN_MINUTES
from app.core.security import generate_jwt_token
from app.utils.otp_generator import generate_otp
from app.services.email import send_email, compose_html
import app.services.public_api as public_api
from app.models.public_api import PublicApiRead 
from  app.utils.limiter import limiter, no_api_key


router = APIRouter(prefix="/users", tags=["Users"])

class UsersPaginated(SQLModel):
    users: Sequence[ProfileOut]
    total: int
    
@router.get("/", response_model=APIResponse[UsersPaginated], openapi_extra={"public": True}, description="get all users, using paginated approach")
# @limiter.limit("60/minute", exempt_when=no_api_key)
def get_users(
    request: Request,
    response: Response,
    session: sessionDeps,
    user: CurrentUserAllowAPI,
    q: Annotated[str | None, Query(description="optional search query", max_length=25)] = None,
    page_size: Annotated[int, Query(le=100, gt=0)] = 10,
    page: Annotated[int, Query(gt=0)] = 1,
    exclude_friends: Annotated[bool | None, Query()] = None,
    country: Annotated[str | None, Query(max_length=25, description="The user's country")] = None
                                    ):
        if exclude_friends is None:
            exclude_friends = False if q else True
        
        users, count = crud.find_all_users(session, user.id, q, page, page_size, exclude_friends, country)


        formatted = [ ProfileOut(id=profile.user_id, profile=profile, friendship=friendship) for profile, friendship in users ] # type: ignore
        
        return APIResponse(
             message="users fetched successfully",
             data=UsersPaginated(users=formatted, total=count)
        )


@router.post("/register", response_model=APIResponse[UserRead])
def register_user(session: sessionDeps,
                  response: Response,
                   user_in: UserCreate):
    u = crud.get_user_by_email(session, user_in.email)
    if u:
        raise HTTPException(
            status_code=400,
            detail="this email is already in use"
        )

    user = crud.create_user(session, user_in)

    access_token_expires = timedelta(minutes=JWT_EXPIRES_IN_MINUTES)

    access_token = generate_jwt_token(user_id=user.id, expires_in=access_token_expires)

    response.set_cookie(
            key="access_token",
            value=access_token,
            samesite="lax",
            httponly=True,
            secure=True,
            max_age=access_token_expires.seconds,
            path="/"
        )
    return APIResponse(
        success=True,
        data=UserRead.model_validate(user),
        message="user created!"
    )


@router.get("/me", response_model=APIResponse[SelfPofileRead])
def get_my_profile(session: sessionDeps, user: CurrentUserSelf):

    self_profile = user.user.profile.model_dump()
    
    self_profile["email"] = user.user.email
    self_profile["is_google_user"] = user.user.google_id is not None
    self_profile["need_otp"] = user.need_otp
    self_profile["otp_enabled"] = user.user.settings.active_otp if user.user.settings else False


    return APIResponse(
        message=f"user fetched",
        data=SelfPofileRead(**self_profile)
    )

class ChangePassword(SQLModel):
    old_password: str
    new_password: str = Field(min_length=6)


@router.patch("/me/password", response_model=APIResponse[None])
def change_password(session: sessionDeps, user: CurrentUser, payload: ChangePassword):
    try:
        crud.update_password(session, user, payload.old_password, payload.new_password)
        return APIResponse(message="password has been changed successfully")
    except ValueError as e:
        raise HTTPException(detail=str(e), status_code=400)


@router.patch("/me/otp", response_model=APIResponse[None])
def update_otp_status(session: sessionDeps, user: CurrentUser, otp: Annotated[bool, Body(embed=True)]):
    try:
        if user.google_id:
            raise ValueError("Google Based accounts can't have otp enabled")
        settings = user.settings

        settings.active_otp = otp
        session.add(settings)
        session.commit()
        session.refresh(settings)
        return APIResponse(
            message="OTP configuration updated"
        )
    except ValueError as e:
        raise HTTPException(detail=str(e), status_code=400)


# class OTPVerifyRequest(BaseModel):
#     otp: str

@router.post("/me/otp/request", response_model=APIResponse[None])
def request_otp(session: sessionDeps, user: CurrentUserSelf, bg_task: BackgroundTasks):
    try:    
        if not user.need_otp:
            raise ValueError("You don't need an OTP")
        u = user.user
        now = datetime.now()

        if u.otp and not u.otp.used_at and u.otp.expires_at > now:
            code = u.otp.otp
        else:
            code = generate_otp()
            if u.otp:
                u.otp.otp = code
                u.otp.expires_at = now + timedelta(minutes=5)
                u.otp.used_at = None
                session.add(u.otp)
            else:
                otp_entry = OTP(user_id=u.id, otp=code, expires_at=now + timedelta(minutes=5))
                session.add(otp_entry)
            session.commit()

        bg_task.add_task(
            send_email,
            to=u.email, # type: ignore
            subject="Confirm it's you",
            body="",
            html=compose_html("otp.html", {"username": u.profile.full_name, "otp": code})
        )

        return APIResponse(message="A code has been sent, check your email")

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/me/otp/verify")
def verify_otp(res: Response, session: sessionDeps, user: CurrentUserSelf, otp: Annotated[str, Body(embed=True)]):
    try:
        now = datetime.now()
        u = user.user
        
        if not user.need_otp:
            raise ValueError("You don't need to validate otp")
        if not u.otp:
            raise ValueError("Invalid code")
        if u.otp.otp != otp.strip():
            raise ValueError("Invalid code, please try again")
        if u.otp.expires_at < now:
            raise ValueError("Code expired, please request another one")
        if u.otp.used_at:
            raise ValueError("Code is already used")

        u.otp.used_at = now
        session.add(u.otp)
        session.add(u)
        session.commit()

        access_token_expires = timedelta(minutes=JWT_EXPIRES_IN_MINUTES)
        token = generate_jwt_token(u.id, access_token_expires)

        res.set_cookie(
            key="access_token",
            value=token,
            samesite="lax",
            httponly=True,
            secure=True,
            max_age=int(access_token_expires.total_seconds()),
            path="/"
        )
        return APIResponse(message="Identity verified")
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.delete("/me/avatar", response_model=APIResponse[UserProfile])
def delete_my_image(session: sessionDeps, user: CurrentUser):
    profile = user.profile
    crud.delete_image(profile.image_url)

    profile.image_url = None

    session.add(profile)
    session.commit()
    session.refresh(profile)
    return APIResponse(
        message="Image has been deleted",
        data=profile
    )




@router.post("/me/logout")
def logout(response: Response, user: CurrentUser):
    response.delete_cookie("access_token", path="/", httponly=True, secure=True, samesite="lax")
    return {"message": "logged out"}



@router.get("/me/api_key", response_model=APIResponse[PublicApiRead])
def get_api_key(session: sessionDeps, user: CurrentUser):
    res: PublicApiRead = public_api.get_api_key(session, user)
    return APIResponse(message="ok", data=res)

@router.post("/me/api_key", response_model=APIResponse[PublicApiRead])
def post_api_key(session: sessionDeps, user: CurrentUser):
    res: PublicApiRead = public_api.create_api_key(session, user)
    return APIResponse(message="ok", data=res)

@router.delete("/me/api_key", response_model=APIResponse[PublicApiRead])
def delete_api_key(session: sessionDeps, user: CurrentUser):
    public_api.delete_api_key(session, user)
    return APIResponse(message="ok", data=PublicApiRead())




VALID_STYLES_DESC = ", ".join([f"\"{style.value}\"" for style in TravelStyle])

def profile_update_parser(
        full_name: Annotated[str | None, Form()] = None,
        bio: Annotated[str | None, Form()] = None,
        country: Annotated[str | None, Form()] = None,
        travel_style: Annotated[str | None, Form(description=f"Comma-separated. Choose from: {VALID_STYLES_DESC}")] = None
        ):

    styles = None

    if travel_style:
        try:
            parsed_styles = [TravelStyle(s.strip()) for s in travel_style.split(",") if s.strip()]
            styles = list(dict.fromkeys(parsed_styles))
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid travel style option, check docs for more details")
    return ProfileUpdate(full_name=full_name, bio=bio, country=country, travel_style=styles)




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


@router.get("/{user_id}", response_model=APIResponse[ProfileOut], openapi_extra={"public": True}, description="Find a user profile by it's id", name="Find a user")
@limiter.limit("60/minute", exempt_when=no_api_key)
def get_user_profile(request:Request, response: Response, session: sessionDeps, user: CurrentUserAllowAPI, user_id: str):
    found_user = crud.get_user_by_id(session, user_id)
    meta = crud.get_user_metadata(session, user, user_id)
    if not found_user:
        raise HTTPException(
            status_code=404,
            detail="User was not found"
        )
    return APIResponse(
        message="user fetched successfully",
        data=ProfileOut(
            id=found_user.id,
            profile=found_user.profile,
            friendship=get_relation_between(session, user.id, found_user.id),
            meta=meta
        )
    )





