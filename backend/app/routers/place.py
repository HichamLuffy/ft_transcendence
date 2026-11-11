from sqlmodel import SQLModel
from fastapi import APIRouter, HTTPException, Query, Body
from app.models.places import Places, PlacesRead
from app.utils.api_response import APIResponse
from app.services import place as crud
from app.dependencies import sessionDeps, CurrentUser, CurrentUserAllowAPI
from typing import Annotated, Literal
from sqlalchemy import and_

router = APIRouter(prefix="/places", tags=["places"])


@router.post("/", response_model=APIResponse[Places])
def post_place(place_input: crud.PlacePost, user: CurrentUser, session: sessionDeps):
    try:
        new_place = crud.create_place(session, place_input)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=new_place,
        message="place added"
    )


@router.get("/id/{place_id}", response_model=APIResponse[PlacesRead], openapi_extra={"public": True}, description="this route gets a specific place using its id")
def get_place(place_id: str, session: sessionDeps, user: CurrentUserAllowAPI):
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
def get_all(user: CurrentUserAllowAPI, session: sessionDeps, offset: int = 0, limit: int = 10):
    try:
        places_list = crud.get_places(session, offset, limit)
    except ValueError as e:
        raise HTTPException(ssqlalchemytatus_code=400, detail=str(e))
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
def get_query(user: CurrentUser, session: sessionDeps, name: Annotated[str | None, Query(max_length=100)] = None, offset: Annotated[int | None, Query()] = None, limit: Annotated[int | None, Query()] = None, tags: Annotated[list[str] | None, Query()] = None):
    try:
        results, total = crud.get_data_query(user.id, session, name, offset, limit, tags)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_places(places=results, total=total),
        message="data got"
    )

@router.get("/search/{city_id}", response_model=APIResponse[paginated_places])
def get_places_city(user: CurrentUser, session: sessionDeps, city_id: str, tags: Annotated[list[str] | None, Query()] = None, name: Annotated[str | None, Query(max_length=100)] = None, offset: Annotated[int, Query(ge=1)] = 1):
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
def get_nearby(user: CurrentUser, session: sessionDeps,lat: Annotated[float | None, Query()], long: Annotated[float | None, Query()], exclude: Annotated[str | None, Query()], rating: Annotated[bool, Query()] = False):
    try:
        results = crud.nearby_get(session=session, lat=lat, long=long, exclude_id=exclude, rating=rating)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=results,
        message="data got"
    )

@router.get("/page/", response_model=APIResponse[paginated_places])
def get_place_page(user: CurrentUser, session: sessionDeps, index: Annotated[int, Query()] = 1, limit: Annotated[int | None, Query()] = None, exclude: Annotated[str | None, Query()] = None, tags: Annotated[list[str] | None, Query()] = None):
    try:
        places, total = crud.get_page_place(user.id, session, index, limit, exclude, tags)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_places(places=places, total=total),
        message="data got"
    )

@router.get("/A-Z/", response_model=APIResponse[paginated_places])
def get_place_page(user: CurrentUser, session: sessionDeps, index: Annotated[int, Query()] = 1, limit: Annotated[int | None, Query()] = None, exclude: Annotated[str | None, Query()] = None, tags: Annotated[list[str] | None, Query()] = None, desc: Annotated[bool, Query()] = False):
    try:
        places, total = crud.get_page_place_A_Z(user.id, session, index, limit, exclude, tags, desc)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_places(places=places, total=total),
        message="data got"
    )

@router.get("/A-Z/search/", response_model=APIResponse[paginated_places])
def place_page_A_Z_search(user: CurrentUser, session: sessionDeps, name: Annotated[str | None, Query(max_length=100)] = None, offset: Annotated[int | None, Query()] = None, limit: Annotated[int | None, Query()] = None, tags: Annotated[list[str] | None, Query()] = None, desc: Annotated[bool, Query()] = False):
    try:
        results, total = crud.get_page_place_A_Z_search(user.id, session, name, offset, limit, tags, desc)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_places(places=results, total=total),
        message="data got"
    )

@router.get("/rating/", response_model=APIResponse[paginated_places])
def get_place_page(user: CurrentUser, session: sessionDeps, index: Annotated[int, Query()] = 1, limit: Annotated[int | None, Query()] = None, exclude: Annotated[str | None, Query()] = None, tags: Annotated[list[str] | None, Query()] = None, desc: Annotated[bool, Query()] = False):
    try:
        places, total = crud.get_page_place_rating(user.id, session, index, limit, exclude, tags, desc)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_places(places=places, total=total),
        message="data got"
    )

@router.get("/rating/search/", response_model=APIResponse[paginated_places])
def place_page_rating_search(user: CurrentUser, session: sessionDeps, name: Annotated[str | None, Query(max_length=100)] = None, offset: Annotated[int | None, Query()] = None, limit: Annotated[int | None, Query()] = None, tags: Annotated[list[str] | None, Query()] = None, desc: Annotated[bool, Query()] = False):
    try:
        results, total = crud.get_page_place_rating_search(user.id, session, name, offset, limit, tags, desc)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_places(places=results, total=total),
        message="data got"
    )

@router.get("/trending/", response_model=APIResponse[paginated_places])
def get_place_page(user: CurrentUser, session: sessionDeps, index: Annotated[int, Query()] = 1, limit: Annotated[int | None, Query()] = None, exclude: Annotated[str | None, Query()] = None, period: Annotated[Literal["week", "month", "year"] | None, Query()] = None, tags: Annotated[list[str] | None, Query()] = None):
    try:
        places, total = crud.get_page_place_trending(user.id, session, index, limit, exclude, period, tags)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_places(places=places, total=total),
        message="data got"
    )

@router.get("/trending/search/", response_model=APIResponse[paginated_places])
def place_page_trending_search(user: CurrentUser, session: sessionDeps, name: Annotated[str | None, Query(max_length=100)] = None, offset: Annotated[int | None, Query()] = None, limit: Annotated[int | None, Query()] = None, period: Annotated[Literal["week", "month", "year"] | None, Query()] = None, tags: Annotated[list[str] | None, Query()] = None):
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
        results = crud.get_trips_place(session=session, id=id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=results,
        message="trips got"
    )

@router.delete("/id/{place_id}/delete", response_model=APIResponse[Places])
def del_place(place_id: str, user: CurrentUser, session: sessionDeps):
    try:
        results = crud.place_del(session=session, id=place_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=results,
        message="place deleted"
    )

# @router.get("/")

# @router.get("/recommended", response_model=APIResponse[Places])
# def get_recommended(session: sessionDeps, user: CurrentUser, lat: Annotated[float, Query()], long: Annotated[float, Query()], exclude_id: Annotated[str, Query()]):
#     try:
#         results: crud.nearby_get(session=session, lat=lat, long=long, exclude_id=exclude_id)

# @router.patch("/update/{place_id}", response_model=APIResponse[PlacesRead])
# def update_place(place_id: str, user: CurrentUser, session: sessionDeps, review_count: Annotated[int, Body()], avg_rating: Annotated[int, Body()]):
#     try:
#         results = crud.place_update(session=session, id=place_id, review_count=review_count, avg_rating=avg_rating)
#     except ValueError as e:
#         raise HTTPException(status_code=400, detail=str(e))
#     return APIResponse(
#         data=results,
#         message="place updated"
#     )