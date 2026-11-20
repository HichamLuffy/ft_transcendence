from sqlmodel import SQLModel
from fastapi import HTTPException, APIRouter, Query, Body, Request, Response
from app.utils.api_response import APIResponse
from typing import Literal, Annotated
from app.dependencies import sessionDeps, CurrentUser, CurrentUserAllowAPI
from app.services import city as crud
from app.models.city import City, CityGet
from app.utils.limiter import limiter, no_api_key

router = APIRouter(prefix="/city", tags=["city"])

# @router.post("/", response_model=APIResponse[City])
# def post_city(user: CurrentUser, city_post: crud.PostCity, session: sessionDeps):
#     try:
#         new_city = crud.create_city(city_post, session)
#     except ValueError as e:
#         raise HTTPException(status_code=400, detail=str(e))
#     return APIResponse(
#         data=new_city,
#         message="city added"
#     )

@router.get("/all/", response_model=APIResponse[list], openapi_extra={"public": True}, description="this route gets every city we have in the database")
@limiter.limit("60/minute", exempt_when=no_api_key)
def get_all(request: Request, response: Response, user: CurrentUserAllowAPI, session: sessionDeps, offset: Annotated[int, Query(ge=0, le=100)] = 0, limit: Annotated[int, Query(ge=0, le=100)] = 10):
    try:
        all_cities = crud.get_all_cities(session, offset, limit)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    if not all_cities:
        raise HTTPException(status_code=404, detail="database is empty")
    return APIResponse(
        data=all_cities,
        message="all cities got"
    )

class paginated_cities(SQLModel):
    places: list[CityGet]
    total: int

@router.get("/search/", response_model=APIResponse[paginated_cities])
def get_query(user: CurrentUser, session: sessionDeps, name: Annotated[str | None, Query(max_length=100)] = None, offset: Annotated[int, Query(ge=0, le=100)] = 0, limit: Annotated[int, Query(ge=0, le=100)] = 10, tags: Annotated[list[str] | None, Query()] = None):
    try:
        results, total = crud.get_query_city(user.id, session, name, offset, limit, tags)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_cities(places=results, total=total),
        message="data got"
    )

class NearbyPLace(SQLModel):
    distance: float = 0.0
    target: City

@router.get("/nearby/", response_model=APIResponse[list[NearbyPLace]])
def get_nearby(user: CurrentUser, session: sessionDeps,lat: Annotated[float | None, Query(ge=-90, le=90)], long: Annotated[float | None, Query(ge=-180, le=180)], exclude: Annotated[str | None, Query()] = None, rating: Annotated[bool, Query()] = False):
    try:
        results = crud.nearby_get(session=session, lat=lat, long=long, exclude_id=exclude, rating=rating)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    # if not results:
    #     raise HTTPException(status_code=404, detail="Not Found")
    return APIResponse(
        data=results,
        message="data got"
    )

@router.get("/id/{city_id}", response_model=APIResponse[CityGet], openapi_extra={"public": True}, description="this route gets a specific city using its id")
@limiter.limit("60/minute", exempt_when=no_api_key)
def get_city(request:Request, response: Response, user: CurrentUserAllowAPI, city_id: str, session: sessionDeps):
    try:
        city_got = crud.get_city_by_id(ident=city_id, session=session)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    if not city_got:
        raise HTTPException(status_code=404, detail=str("Not Found"))
    return APIResponse(
        data=city_got,
        message="city got"
    )

@router.get("/page/", response_model=APIResponse[paginated_cities])
def get_city_page(user: CurrentUser, session: sessionDeps, index: Annotated[int, Query(ge=1, le=100)] = 1, limit: Annotated[int | None, Query(ge=0, le=100)] = None, exclude: Annotated[str | None, Query()] = None, tags: Annotated[list[str] | None, Query()] = None):
    try:
        places, total = crud.get_page_city(session, index, limit, exclude, tags)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_cities(places=places, total=total),
        message="data got"
    )


# @router.delete("/id/{city_id}/delete", response_model=APIResponse[City])
# def del_city(city_id: str, user: CurrentUser, session: sessionDeps):
#     try:
#         results = crud.city_del(session=session, id=city_id)
#     except ValueError as e:
#         raise HTTPException(status_code=400, detail=str(e))
#     return APIResponse(
#         data=results,
#         message="place deleted"
#     )

@router.get("/A-Z/", response_model=APIResponse[paginated_cities])
def get_city_page_A_Z(user: CurrentUser, session: sessionDeps, index: Annotated[int, Query(ge=1, le=100)] = 1, limit: Annotated[int | None, Query(ge=0, le=100)] = None, exclude: Annotated[str | None, Query()] = None, tags: Annotated[list[str] | None, Query()] = None, desc: Annotated[bool, Query()] = False):
    try:
        places, total = crud.get_page_city_A_Z(user.id, session, index, limit, exclude, tags, desc)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_cities(places=places, total=total),
        message="data got"
    )

@router.get("/A-Z/search/", response_model=APIResponse[paginated_cities])
def city_page_A_Z_search(user: CurrentUser, session: sessionDeps, name: Annotated[str | None, Query(max_length=100)] = None, offset: Annotated[int, Query(ge=0, le=100)] = 0, limit: Annotated[int, Query(ge=0, le=100)] = 10, tags: Annotated[list[str] | None, Query()] = None, desc: Annotated[bool, Query()] = False):
    try:
        results, total = crud.get_page_city_A_Z_search(user.id, session, name, offset, limit, tags, desc)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_cities(places=results, total=total),
        message="data got"
    )

@router.get("/rating/", response_model=APIResponse[paginated_cities])
def get_city_page_rating(user: CurrentUser, session: sessionDeps, index: Annotated[int, Query(ge=1, le=100)] = 1, limit: Annotated[int | None, Query(ge=0, le=100)] = None, exclude: Annotated[str | None, Query()] = None, tags: Annotated[list[str] | None, Query()] = None, desc: Annotated[bool, Query()] = False):
    try:
        places, total = crud.get_page_city_rating(session, index, limit, exclude, tags, desc)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_cities(places=places, total=total),
        message="data got"
    )

@router.get("/rating/search/", response_model=APIResponse[paginated_cities])
def city_page_rating_search(user: CurrentUser, session: sessionDeps, name: Annotated[str | None, Query(max_length=100)] = None, offset: Annotated[int, Query(ge=0, le=100)] = 0, limit: Annotated[int, Query(ge=0, le=100)] = 10, tags: Annotated[list[str] | None, Query()] = None, desc: Annotated[bool, Query()] = False):
    try:
        results, total = crud.get_page_city_rating_search(session, name, offset, limit, tags, desc)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_cities(places=results, total=total),
        message="data got"
    )

@router.get("/trending/", response_model=APIResponse[paginated_cities])
def get_city_page_trending(user: CurrentUser, session: sessionDeps, index: Annotated[int, Query(ge=1, le=100)] = 1, limit: Annotated[int | None, Query(ge=0, le=100)] = None, exclude: Annotated[str | None, Query()] = None, period: Annotated[Literal["week", "month", "year"] | None, Query(max_length=5, min_length=4)] = None, tags: Annotated[list[str] | None, Query()] = None):
    try:
        places, total = crud.get_page_city_trending(session, index, limit, exclude, period, tags)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_cities(places=places, total=total),
        message="data got"
    )

@router.get("/trending/search/", response_model=APIResponse[paginated_cities])
def city_page_trending_search(user: CurrentUser, session: sessionDeps, name: Annotated[str | None, Query(max_length=100)] = None, offset: Annotated[int, Query(ge=0, le=100)] = 0, limit: Annotated[int, Query(ge=0, le=100)] = 10, period: Annotated[Literal["week", "month", "year"] | None, Query(max_length=5, min_length=4)] = None, tags: Annotated[list[str] | None, Query()] = None):
    try:
        results, total = crud.get_page_city_trending_search(session, name, offset, limit, period, tags)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_cities(places=results, total=total),
        message="data got"
    )
