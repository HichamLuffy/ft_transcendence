from fastapi import APIRouter, HTTPException
from app.models.trip import TripCreate, TripRead, Trip
from app.dependencies import sessionDeps, CurrentUser
import app.services.trips as crud
from app.utils.api_response import APIResponse

router = APIRouter(prefix="/trips", tags=["Trips"])


@router.post("/", response_model=APIResponse[TripRead])
def create_trip(session: sessionDeps, user: CurrentUser, trip_in: TripCreate):
    try:
        trip = crud.create_trip(session, user.id, trip_in)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    return APIResponse(
        data=TripRead.model_validate(trip),
        message="trip created!"
    )


@router.get("/", response_model=APIResponse[list[TripRead]])
def get_user_trips(session: sessionDeps, user: CurrentUser):
    trips: list[Trip] = crud.get_user_trips(session, user)
    return APIResponse(
        data=[TripRead.model_validate(trip) for trip in trips],
        message="list of trips"
    )

@router.get("/{trip_id}", response_model=APIResponse[TripRead])
def get_trip_by_id(session: sessionDeps, user: CurrentUser, trip_id: str):
    try:
        trip: Trip = crud.get_trip_by_id(session, trip_id, user.id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    return APIResponse(
        data=TripRead.model_validate(trip),
        message="trip by id"
    )