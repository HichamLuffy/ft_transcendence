from fastapi import APIRouter, Body, HTTPException, Query
from app.dependencies import sessionDeps, CurrentUser
from typing import Annotated, Literal
from app.utils.api_response import APIResponse
from app.models.friendship import Friendship, FriendshipItem

import app.services.friends as crud


router = APIRouter(prefix="/friends", tags=["Friends"])


@router.post("", response_model=APIResponse[Friendship])
def request_friend(session: sessionDeps,
                   user: CurrentUser, 
                   addresse_id: Annotated[str, Body(max_length=7, embed=True)]):
    try:
        relation = crud.send_request(session, user, addresse_id)
    except ValueError as e:
        raise HTTPException(
            status_code=400,
            detail=str(e)
        )
    return APIResponse(
        message="Request sent sucessfully!",
        data=relation
    )


@router.get("", response_model=APIResponse[list[FriendshipItem]])
def get_friends(session: sessionDeps, user: CurrentUser):
    friendships = crud.get_my_friends(session, user.id)

    return APIResponse(
        message="friends fetched",
        data=friendships
    )


@router.get("/requests", response_model=APIResponse[list[FriendshipItem]])
def ger_requests(session: sessionDeps, user: CurrentUser,
                  direction: Annotated[Literal["incoming", "outgoing"],Query(description="sent ot recieved requests?")] = "incoming"):
    requests = crud.get_requests(session, user.id, direction)

    return APIResponse(
        message=f"${direction} requests have fetched",
        data=requests
    )

@router.delete("/{friendship_id}", response_model=APIResponse[Friendship])
def remove_friend(session: sessionDeps, user: CurrentUser, friendship_id: int):
    try:
        friendship = crud.delete_friendship(session, user.id, friendship_id)
    except ValueError as e:
        raise HTTPException(
            status_code=400,
            detail=str(e)
        )
    return APIResponse(
        message="friendship deleted",
        data=friendship
    )

@router.get("/online", response_model=APIResponse[list[FriendshipItem]])
def get_online_friends(session: sessionDeps, user: CurrentUser):
    friendships = crud.get_my_friends(session, user.id, online_only=True)

    return APIResponse(
        message="friends fetched",
        data=friendships
    )

