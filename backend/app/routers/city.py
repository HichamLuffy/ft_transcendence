from sqlmodel import SQLModel
from fastapi import HTTPException, APIRouter, Query
from app.utils.api_response import APIResponse
from typing import Optional, Annotated
from app.dependencies import sessionDeps
from app.services import city as crud
from app.models.city import City, CityGet

router = APIRouter(prefix="/city", tags=["city"])

@router.post("/", response_model=APIResponse[City])
def post_city(city_post: crud.PostCity, session: sessionDeps):
    try:
        new_city = crud.create_city(input_city=city_post, session=session)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=new_city,
        message="city added"
    )

@router.get("/all/", response_model=APIResponse[list])
def get_all(session: sessionDeps, offset: Annotated[int, Query()] = 0, limit: Annotated[int, Query()] = 10):
    try:
        all_cities = crud.get_all_cities(session=session, offset=offset, limit=limit)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    if not all_cities:
        raise HTTPException(status_code=404, detail="database is empty")
    return APIResponse(
        data=all_cities,
        message="all cities got"
    )

@router.get("/search/", response_model=APIResponse[list])
def get_quary(session: sessionDeps, name: Annotated[str | None, Query()] = None, offset: Annotated[int | None, Query()] = None, limit: Annotated[int | None, Query()] = None):
    try:
        results = crud.get_quary_city(session, name, offset, limit)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    if not results:
        raise HTTPException(status_code=404, detail="Not Found")
    return APIResponse(
        data=results,
        message="data got"
    )

@router.get("/id/{city_id}", response_model=APIResponse[CityGet])
def get_city(city_id: str, session: sessionDeps):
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

class paginated_cities(SQLModel):
    places: list[CityGet]
    total: int

@router.get("/page/", response_model=APIResponse[paginated_cities])
def get_city_page(session: sessionDeps, index: Annotated[int, Query()] = 1):
    try:
        cities, total = crud.get_page_city(session=session, index=index)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginated_cities(places=list(cities), total=int(total)),
        message="data got"
    )