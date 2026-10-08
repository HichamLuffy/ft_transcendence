from sqlmodel import SQLModel, select
from fastapi import APIRouter, HTTPException
from app.models.places import Places, PlacesRead
from app.utils.api_response import APIResponse
from app.services import place as crud
from app.dependencies import sessionDeps

router = APIRouter(prefix="/places", tags=["places"])

class PlaceGet(SQLModel):
    name: str
    category: None
    country: None
    longitude: float
    latitude: float
    tags: list[str]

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

@router.get("/{place_id}", response_model=APIResponse[PlacesRead])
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

@router.get("/", response_model=APIResponse[list])
def get_all(session: sessionDeps, offset: int = 0, limit: int = 10):
    try:
        places_list = crud.get_places(session=session, offset=offset, limit=limit)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    if not places_list:
        raise HTTPException(status_code=404, detail="database is empty")
    return APIResponse(
        data=places_list,
        message="data got"
    )

@router.get("/", response_model=APIResponse[list])
def get_query(name: str | None = None, offset: int | None = None, limit: int | None = None):
    try:
        results = crud.get_data_query(name, offset, limit)
    except ValueError as e:
        HTTPException(status_code=400, detail=str(e))
    if not results:
        HTTPException(status_code=404, detail="Not Found")
    return APIResponse(
        data=results,
        message="data got"
    )