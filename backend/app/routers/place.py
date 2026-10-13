from sqlmodel import SQLModel, select, col
from fastapi import APIRouter, HTTPException, Query
from app.models.places import Places, PlacesRead
from app.utils.api_response import APIResponse
from app.services import place as crud
from app.dependencies import sessionDeps
from typing import Annotated
from sqlalchemy import and_

router = APIRouter(prefix="/places", tags=["places"])

# class PlacePost(SQLModel):
#     name: str
#     category: str
#     country: str
#     latitude: float
#     longitude: float
#     tags: list[str]
#     city: str
#     images: list[str]
#     cover_photo_url: str


@router.post("/", response_model=APIResponse[Places])
def post_place(place_input: crud.PlacePost, session: sessionDeps):
    try:
        new_place = crud.create_place(session=session, input_place=place_input)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=new_place,
        message="place added"
    )

# @router.get("/nearby", response_model=list[Places])
# def get_nearby_places(session: sessionDeps, lat: Annotated[float, Query()], lang: Annotated[float, Query()]):
#     q = select(Places).where(and_(
#         abs(col(Places.latitude) - lat) < 1,
#         abs(col(Places.longitude) - lang) < 1
#     ))

#     places = session.exec(q)
    
#     return places


@router.get("/id/{place_id}", response_model=APIResponse[PlacesRead])
def get_place(place_id: str, session: sessionDeps):
    try:
        place_read = crud.fetch_place_by_id(session=session, ident=place_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    if not place_read:
        raise HTTPException(status_code=404, detail=str("Not Found"))
    return APIResponse(
        data=place_read,
        message="place_got"
    )


@router.get("/all/", response_model=APIResponse[list])
def get_all(session: sessionDeps, offset: int = 0, limit: int = 10):
    try:
        places_list = crud.get_places(session=session, offset=offset, limit=limit)
    except ValueError as e:
        raise HTTPException(ssqlalchemytatus_code=400, detail=str(e))
    if not places_list:
        raise HTTPException(status_code=404, detail="database is empty")
    return APIResponse(
        data=places_list,
        message="data got"
    )

@router.get("/search/", response_model=APIResponse[list])
def get_query(session: sessionDeps, name: Annotated[str | None, Query()] = None, offset: Annotated[int | None, Query()] = None, limit: Annotated[int | None, Query()] = None):
    try:
        results = crud.get_data_query(session, name, offset, limit)
    except ValueError as e:
        HTTPException(status_code=400, detail=str(e))
    if not results:
        HTTPException(status_code=404, detail="Not Found")
    return APIResponse(
        data=results,
        message="data got"
    )

@router.get("/nearby/", response_model=APIResponse[list])
def get_nearby(session: sessionDeps,lat: Annotated[float | None, Query()], long: Annotated[float | None, Query()]):
    try:
        results = crud.nearby_get(session=session, lat=lat, long=long)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    # if not results:
    #     raise HTTPException(status_code=404, detail="Not Found")
    return APIResponse(
        data=results,
        message="data got"
    )

class paginated_places(SQLModel):
    places: list[PlacesRead]
    total: int

@router.get("/page/", response_model=APIResponse[paginated_places])
def get_place_page(session: sessionDeps, index: str):
    try:
        places, total = crud.get_page_city(session=session, index=index)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_places(places=places, total=total),
        message="data got"
    )