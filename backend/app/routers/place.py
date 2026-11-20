from sqlmodel import SQLModel
from fastapi import APIRouter, HTTPException, Query, Path, Request, Response
from app.models.places import Places, PlacesRead
from app.utils.api_response import APIResponse
from app.services import place as crud
from app.dependencies import sessionDeps, CurrentUser, CurrentUserAllowAPI
from typing import Annotated, Literal
from sqlalchemy import and_
from app.utils.limiter import limiter, no_api_key

router = APIRouter(prefix="/places", tags=["places"])


# @router.post("/", response_model=APIResponse[Places])
# def post_place(place_input: crud.PlacePost, user: CurrentUser, session: sessionDeps):
#     try:
#         new_place = crud.create_place(session, place_input)
#     except ValueError as e:
#         raise HTTPException(status_code=400, detail=str(e))
#     return APIResponse(
#         data=new_place,
#         message="place added"
#     )


@router.get("/id/{place_id}", response_model=APIResponse[PlacesRead], openapi_extra={"public": True}, description="this route gets a specific place using its id")
@limiter.limit("60/minute", exempt_when=no_api_key)
def get_place(request:Request, response: Response, place_id: str, session: sessionDeps, user: CurrentUserAllowAPI):
    try:
        place_read = crud.fetch_place_by_id(session, place_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    if not place_read:
        raise HTTPException(status_code=404, detail=str("Not Found"))
    return APIResponse(
        data=place_read,    
        message="place_got"
    )


@router.get("/all/", response_model=APIResponse[list], openapi_extra={"public": True}, description="this route gets every place we have in the database")
@limiter.limit("60/minute", exempt_when=no_api_key)
def get_all(request:Request, response: Response, user: CurrentUserAllowAPI, session: sessionDeps, offset: Annotated[int, Query(ge=0, le=100)] = 0, limit: Annotated[int, Query(ge=0, le=100)] = 10):
    try:
        places_list = crud.get_places(session, offset, limit)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    if not places_list:
        raise HTTPException(status_code=404, detail="database is empty")
    return APIResponse(
        data=places_list,
        message="data got"
    )

class paginated_places(SQLModel):
    places: list[PlacesRead]
    total: int

@router.get("/search/", response_model=APIResponse[paginated_places])
def get_query(user: CurrentUser, session: sessionDeps, name: Annotated[str | None, Query(max_length=100)] = None, offset: Annotated[int, Query(ge=0, le=100)] = 0, limit: Annotated[int, Query(ge=0, le=100)] = 10, tags: Annotated[list[str] | None, Query()] = None):
    try:
        results, total = crud.get_data_query(user.id, session, name, offset, limit, tags)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_places(places=results, total=total),
        message="data got"
    )

@router.get("/search/{city_id}", response_model=APIResponse[paginated_places])
def get_places_city(user: CurrentUser, session: sessionDeps, city_id: Annotated[str, Path(max_length=50)], tags: Annotated[list[str] | None, Query()] = None, name: Annotated[str | None, Query(max_length=100)] = None, offset: Annotated[int, Query(ge=1, le=100)] = 1):
    try:
        results, total = crud.get_city_places(session, city_id, name, offset, tags)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_places(places=results, total=total),
        message="places got",
    )

class NearbyPLace(SQLModel):
    distance: float = 0.0
    target: PlacesRead

@router.get("/nearby/", response_model=APIResponse[list[NearbyPLace]])
def get_nearby(user: CurrentUser, session: sessionDeps,lat: Annotated[float | None, Query(ge=-90, le=90)], long: Annotated[float | None, Query(ge=-180, le=180)], exclude: Annotated[str | None, Query()] = None):
    try:
        results = crud.nearby_get(session, lat, long, exclude)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=results,
        message="data got"
    )

@router.get("/page/", response_model=APIResponse[paginated_places])
def get_place_page(user: CurrentUser, session: sessionDeps, index: Annotated[int, Query(ge=1, le=100)] = 1, limit: Annotated[int | None, Query(ge=0, le=100)] = None, exclude: Annotated[str | None, Query()] = None, tags: Annotated[list[str] | None, Query()] = None, city: Annotated[str | None, Query()] = None):
    try:
        places, total = crud.get_page_place(user.id, session, index, limit, exclude, tags, city)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_places(places=places, total=total),
        message="data got"
    )

@router.get("/A-Z/", response_model=APIResponse[paginated_places])
def get_place_page_A_Z(user: CurrentUser, session: sessionDeps, index: Annotated[int, Query(ge=1, le=100)] = 1, limit: Annotated[int | None, Query(ge=0, le=100)] = None, exclude: Annotated[str | None, Query()] = None, tags: Annotated[list[str] | None, Query()] = None, desc: Annotated[bool, Query()] = False, city: Annotated[str | None, Query()] = None):
    try:
        places, total = crud.get_page_place_A_Z(user.id, session, index, limit, exclude, tags, desc, city)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_places(places=places, total=total),
        message="data got"
    )

@router.get("/A-Z/search/", response_model=APIResponse[paginated_places])
def place_page_A_Z_search(user: CurrentUser, session: sessionDeps, name: Annotated[str | None, Query(max_length=100)] = None, offset: Annotated[int, Query(ge=0, le=100)] = 0, limit: Annotated[int, Query(ge=0, le=100)] = 10, tags: Annotated[list[str] | None, Query()] = None, desc: Annotated[bool, Query()] = False):
    try:
        results, total = crud.get_page_place_A_Z_search(user.id, session, name, offset, limit, tags, desc)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_places(places=results, total=total),
        message="data got"
    )

@router.get("/rating/", response_model=APIResponse[paginated_places])
def get_place_page_rating(user: CurrentUser, session: sessionDeps, index: Annotated[int, Query(ge=1, le=100)] = 1, limit: Annotated[int | None, Query(ge=0, le=100)] = None, exclude: Annotated[str | None, Query()] = None, tags: Annotated[list[str] | None, Query()] = None, desc: Annotated[bool, Query()] = False):
    try:
        places, total = crud.get_page_place_rating(user.id, session, index, limit, exclude, tags, desc)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_places(places=places, total=total),
        message="data got"
    )

@router.get("/rating/search/", response_model=APIResponse[paginated_places])
def place_page_rating_search(user: CurrentUser, session: sessionDeps, name: Annotated[str | None, Query(max_length=100)] = None, offset: Annotated[int, Query(ge=0, le=100)] = 0, limit: Annotated[int, Query(ge=0, le=100)] = 10, tags: Annotated[list[str] | None, Query()] = None, desc: Annotated[bool, Query()] = False):
    try:
        results, total = crud.get_page_place_rating_search(user.id, session, name, offset, limit, tags, desc)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_places(places=results, total=total),
        message="data got"
    )

@router.get("/trending/", response_model=APIResponse[paginated_places])
def get_place_page_trending(user: CurrentUser, session: sessionDeps, index: Annotated[int, Query(ge=1, le=100)] = 1, limit: Annotated[int | None, Query(ge=0, le=100)] = None, exclude: Annotated[str | None, Query()] = None, period: Annotated[Literal["week", "month", "year"] | None, Query(max_length=5, min_length=4)] = None, tags: Annotated[list[str] | None, Query()] = None, city: Annotated[str | None, Query()] = None):
    try:
        places, total = crud.get_page_place_trending(user.id, session, index, limit, exclude, period, tags, city)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_places(places=places, total=total),
        message="data got"
    )

@router.get("/trending/search/", response_model=APIResponse[paginated_places])
def place_page_trending_search(user: CurrentUser, session: sessionDeps, name: Annotated[str | None, Query(max_length=100)] = None, offset: Annotated[int, Query(ge=0, le=100)] = 0, limit: Annotated[int, Query(ge=0, le=100)] = 10, period: Annotated[Literal["week", "month", "year"] | None, Query(max_length=5, min_length=4)] = None, tags: Annotated[list[str] | None, Query()] = None):
    try:
        results, total = crud.get_page_place_trending_search(user.id, session, name, offset, limit, period, tags)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_places(places=results, total=total),
        message="data got"
    )

@router.get("/id/{place_id}/trips", response_model=APIResponse[list])
def get_place_trips(user: CurrentUser, session: sessionDeps, id: Annotated[str, Query()]):
    try:
        results = crud.get_trips_place(session, id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=results,
        message="trips got"
    )

# @router.delete("/id/{place_id}/delete", response_model=APIResponse[Places])
# def del_place(place_id: str, user: CurrentUser, session: sessionDeps):
#     try:
#         results = crud.place_del(session, place_id)
#     except ValueError as e:
#         raise HTTPException(status_code=400, detail=str(e))
#     return APIResponse(
#         data=results,
#         message="place deleted"
#     )
