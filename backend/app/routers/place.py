from sqlmodel import SQLModel
from fastapi import APIRouter, HTTPException, Query, Body
from app.models.places import Places, PlacesRead
from app.utils.api_response import APIResponse
from app.services import place as crud
from app.dependencies import sessionDeps, CurrentUser
from typing import Annotated, Literal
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
def post_place(place_input: crud.PlacePost, user: CurrentUser, session: sessionDeps):
    try:
        new_place = crud.create_place(session=session, input_place=place_input)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=new_place,
        message="place added"
    )


@router.get("/id/{place_id}", response_model=APIResponse[PlacesRead])
def get_place(place_id: str, session: sessionDeps, user: CurrentUser):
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
def get_all(user: CurrentUser, session: sessionDeps, offset: int = 0, limit: int = 10):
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

class paginated_places(SQLModel):
    places: list[PlacesRead]
    total: int

@router.get("/search/", response_model=APIResponse[paginated_places])
def get_query(user: CurrentUser, session: sessionDeps, name: Annotated[str | None, Query()] = None, offset: Annotated[int | None, Query()] = None, limit: Annotated[int | None, Query()] = None):
    try:
        results, total = crud.get_data_query(session, name, offset, limit)
    except ValueError as e:
        HTTPException(status_code=400, detail=str(e))
    # if not results:
    #     HTTPException(status_code=404, detail="Not Found")
    return APIResponse(
        data=paginated_places(places=results, total=total),
        message="data got"
    )

# @router.get("/search/{city_id}", response_model=APIResponse[paginated_places])
# def get_places_city(user: CurrentUser, session: sessionDeps, tags: Annotated[list[str], Query()], name: Annotated[str, Query()], city_id: str, offset: Annotated[int, Query()] = 1):
#     try:
#         results, total = crud.get_city_places(session=session, name=name, city_id=city_id, offset=offset, tags=tags)
#     except ValueError as e:
#         raise HTTPException(status_code=400, detail=str(e))
#     return APIResponse(
#         data=paginated_places(places=results, total=total),
#         message="places got"
#     )

@router.get("/search/{city_id}", response_model=APIResponse[paginated_places])
def get_places_city(user: CurrentUser, session: sessionDeps, city_id: str, tags: Annotated[list[str] | None, Query()] = None, name: Annotated[str | None, Query()] = None, offset: Annotated[int, Query(ge=1)] = 1):
    try:
        results, total = crud.get_city_places(
            session=session, city_id=city_id, name=name, offset=offset, tags=tags
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_places(places=results, total=total),
        message="places got",
    )

class NearbyPLace(SQLModel):
    distance: float = 0.0
    target: PlacesRead


# @router.get("/nearby/", response_model=APIResponse[nearby_data])
# def get_nearby(user: CurrentUser, session: sessionDeps,lat: Annotated[float | None, Query()], long: Annotated[float | None, Query()], exclude: Annotated[str | None, Query()]):
#     try:
#         results, distances = crud.nearby_get(session=session, lat=lat, long=long, exclude_id=exclude)
#     except ValueError as e:
#         raise HTTPException(status_code=400, detail=str(e))
#     # if not results:
#     #     raise HTTPException(status_code=404, detail="Not Found")
#     return APIResponse(
#         data=nearby_data(places=results, distances=distances),
#         message="data got"
#     )

@router.get("/nearby/", response_model=APIResponse[list[NearbyPLace]])
def get_nearby(user: CurrentUser, session: sessionDeps,lat: Annotated[float | None, Query()], long: Annotated[float | None, Query()], exclude: Annotated[str | None, Query()], rating: Annotated[bool, Query()] = False):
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

@router.get("/page/", response_model=APIResponse[paginated_places])
def get_place_page(user: CurrentUser, session: sessionDeps, index: Annotated[int, Query()] = 1, limit: Annotated[int | None, Query()] = None, exclude: Annotated[str | None, Query()] = None):
    try:
        places, total = crud.get_page_place(session=session, index=index, limit=limit, exclude=exclude)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_places(places=places, total=total),
        message="data got"
    )



@router.get("/A-Z/", response_model=APIResponse[paginated_places])
def get_place_page(user: CurrentUser, session: sessionDeps, index: Annotated[int, Query()] = 1, limit: Annotated[int | None, Query()] = None, exclude: Annotated[str | None, Query()] = None):
    try:
        places, total = crud.get_page_place_A_Z(session=session, index=index, limit=limit, exclude=exclude)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_places(places=places, total=total),
        message="data got"
    )

@router.get("/rating/", response_model=APIResponse[paginated_places])
def get_place_page(user: CurrentUser, session: sessionDeps, index: Annotated[int, Query()] = 1, limit: Annotated[int | None, Query()] = None, exclude: Annotated[str | None, Query()] = None):
    try:
        places, total = crud.get_page_place_rating(session=session, index=index, limit=limit, exclude=exclude)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_places(places=places, total=total),
        message="data got"
    )

@router.get("/trending/", response_model=APIResponse[paginated_places])
def get_place_page(user: CurrentUser, session: sessionDeps, index: Annotated[int, Query()] = 1, limit: Annotated[int | None, Query()] = None, exclude: Annotated[str | None, Query()] = None, period: Annotated[Literal["week", "month", "year"] | None, Query()] = None):
    try:
        places, total = crud.get_page_place_trending(session=session, index=index, limit=limit, exclude=exclude, period=period)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_places(places=places, total=total),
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