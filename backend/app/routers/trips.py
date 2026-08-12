from fastapi import APIRouter
from app.models.trip import TripCreate, TripRead
from app.dependencies import sessionDeps, CurrentUser
import app.services.trips as crud
from app.utils.api_response import APIResponse

router = APIRouter(prefix="/trips", tags=["Trips"])


@router.post("/", response_model=APIResponse[TripRead])
def create_trip(session: sessionDeps, user: CurrentUser, trip_in: TripCreate):
    trip = crud.create_trip(session, user.id, trip_in)
    return APIResponse(
        data=TripRead.model_validate(trip),
        message="trip created!"
    )