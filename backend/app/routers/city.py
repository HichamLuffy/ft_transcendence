from sqlmodel import SQLModel
from fastapi import HTTPException, APIRouter
from app.utils.api_response import APIResponse
from typing import Optional
from app.dependencies import sessionDeps
from app.services import city as crud
from app.models.city import City

router = APIRouter(prefix="/city", tags=["city"])

class imageUrls(SQLModel):
    url: Optional[str] = None
    small_url: Optional[str] = None


class CityGet(SQLModel):
    name: str
    category: str
    country: str
    latitude: float
    longitude: float
    id: str
    tags: list[str]
    images: list[imageUrls]

@router.get("/{city_id}", response_model=APIResponse[CityGet])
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

@router.get("/", response_model=APIResponse[list])
def get_all(session: sessionDeps, offset: int = 0, limit: int = 10):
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

@router.get("/", response_model=APIResponse[list])
def get_quary(name: str | None = None, offset: int | None = None, limit: int | None = None):
    try:
        results = crud.get_quary_city(name, offset, limit)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    if not results:
        raise HTTPException(status_code=404, detail="Not Found")
    return APIResponse(
        data=results,
        message="data got"
    )