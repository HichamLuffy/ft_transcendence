from fastapi import APIRouter, HTTPException, Query, Path, Body
from sqlmodel import SQLModel
from typing import Annotated
from app.models.bucketlist import BucketlistIds, BucketlistRead
from app.models.places import PlacesRead
from app.models.city import CityGet
from app.utils.api_response import APIResponse
from app.dependencies import sessionDeps, CurrentUser
import app.services.bucketlist as crud

router = APIRouter(prefix="/bucketlist", tags=["bucketlist"])


class PaginatedblPlaces(SQLModel):
    places: list[PlacesRead]
    total: int

class PaginatedblCities(SQLModel):
    places: list[CityGet]
    total: int


@router.get("/ids", response_model=APIResponse[BucketlistIds])
def get_bl_ids_entries(user: CurrentUser, session: sessionDeps):
    try:
        results = crud.get_bl_entries_ids(session, user.id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=results,
        message="ids got"
    )

@router.get("/places", response_model=APIResponse[PaginatedblPlaces])
def get_page_places(user: CurrentUser, session: sessionDeps, index: Annotated[int, Query(ge=1)] = 1):
    try:
        rows, total = crud.get_places_page(session, user.id, index)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=PaginatedblPlaces(places=rows, total=total),
        message="paginated places bl got"
    )

@router.get("/cities", response_model=APIResponse[PaginatedblCities])
def get_page_cities(user: CurrentUser, session: sessionDeps, index: Annotated[int, Query(ge=1)] = 1):
    try:
        rows, total = crud.get_cities_page(session, user.id, index)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=PaginatedblCities(places=rows, total=total),
        message="paginated cities bl got"
    )


@router.post("/places/", response_model=APIResponse[BucketlistRead])
def add_place_bl(place_id: Annotated[str, Body(embed=True)], user: CurrentUser, session: sessionDeps):
    try:
        result = crud.add_bl_place(session, user.id, place_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=result,
        message="bucketlist added"
    )

@router.delete("/places/", response_model=APIResponse[BucketlistRead])
def remove_place_bl(place_id: Annotated[str, Body(embed=True)], user: CurrentUser, session: sessionDeps):
    try:
        result = crud.remove_bl_place(session, user.id, place_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=result,
        message="bucketlist deleted"
    )

@router.post("/cities/", response_model=APIResponse[BucketlistRead])
def add_city_bl(city_id: Annotated[str, Body(embed=True)], user: CurrentUser, session: sessionDeps):
    try:
        result = crud.add_bl_city(session, user.id, city_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=result,
        message="bucketlist added"
    )

@router.delete("/cities/", response_model=APIResponse[BucketlistRead])
def remove_city_bl(city_id: Annotated[str, Body(embed=True)], user: CurrentUser, session: sessionDeps):
    try:
        result = crud.remove_bl_city(session, user.id, city_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=result,
        message="bucketlist deleted"
    )