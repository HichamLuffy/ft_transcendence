from fastapi import APIRouter, HTTPException, Query, Body, Path
from sqlmodel import SQLModel
from typing import Annotated
from app.models.bucketlist import paginated_bl, bl_write
from app.utils.api_response import APIResponse
from app.dependencies import sessionDeps, CurrentUser
import app.services.bucketlist as crud

router = APIRouter(prefix="/bucketlist", tags=["buckertlist"])

@router.get("/paginated/", response_model=APIResponse[paginated_bl])
def get_paginated_bl(user: CurrentUser, session: sessionDeps, index: Annotated[int, Query()] = 1):
    try:
        results = crud.get_bl_paginated(session=session, index=index)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=results,
        message="bucketlist got"
    )

@router.post("/", response_model=APIResponse[bl_write])
def create_element(user: CurrentUser, session: sessionDeps, place_id: Annotated[str | None, Body()] = None, city_id: Annotated[str | None, Body()] = None):
    try:
        results = crud.element_create(user_id=user.id, session=session, place_id=place_id, city_id=city_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=results,
        message="table entry created"
    )

@router.delete("/${bl_entry_id}", response_model=APIResponse[bl_write])
def delete_element(user: CurrentUser, session: sessionDeps, bl_entry_id: Annotated[str, Path()]):
    try:
        results = crud.element_delete(session=session, id=bl_entry_id, user_id=user.id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=results,
        message="element deleted"
    )