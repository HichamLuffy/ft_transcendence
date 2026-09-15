from sqlmodel import Session, SQLModel
from fastapi import APIRouter, Depends
from app.models.places import Places, PlacesRead
from app.utils.api_response import APIResponse
from app.services import place as crud
from app.dependencies import get_db

router = APIRouter(prefix="/places", tags=["places"])

class PlaceGet(SQLModel):
    name: str
    category_id: None
    country_id: None
    longitude: float
    latitude: float

# @router.post("/", response_model=Places)
# def post_place(place_input: PlaceCreate, session: Session = Depends(get_db)):
#     try:
#         new_place = crud.create_place(session=session, name=place_input.name, category_id=place_input.category_id, country_id=place_input.country_id, latitude=place_input.latitude, longitude=place_input.longitude)
#     except value as e:
#         raise HTTPException(status_code=400, detail=str(e))
#     return APIResponse(
#         data=new_place,
#         message="place added"
#     )

@router.get("/", responce_model=PlacesRead)
def get_place(place_input: PlaceGet, session: Session = Depends(get_db())):
    try:
        place_read = crud.fetch_place_by_id(session=Session, id=place_input.id)
    except value as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=place_read,
        message="place_got"
    )
