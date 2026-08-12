from fastapi import APIRouter, Body, HTTPException
from app.dependencies import sessionDeps, CurrentUser
from typing import Annotated
from app.utils.api_response import APIResponse
from app.models.friendship import Friendship

import app.services.friends as crud


router = APIRouter(prefix="/freinds", tags=["Friends"])


@router.post("/", response_model=APIResponse[Friendship])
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