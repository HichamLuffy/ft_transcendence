from fastapi import APIRouter, HTTPException
from app.dependencies import sessionDeps, CurrentUser
import app.services.trips.trip_activity_service as crud
from app.utils.api_response import APIResponse
from app.models.trip_activities import TripActivityRead, TripActivityCreate, TripActivityUpdate, ActivityDoneUpdate

router = APIRouter(prefix="/trips", tags=["Trips"])


@router.post("/{trip_id}/activity/create", response_model=APIResponse[TripActivityRead])
def create_trip_activity(session: sessionDeps, user: CurrentUser, trip_id: str, playload: TripActivityCreate):
    try:
        activity = crud.create_trip_activity(session, user.id, trip_id, playload)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=activity,
        message="activity created!"
    )

@router.get("/{trip_id}/activities", response_model=APIResponse[list[TripActivityRead]])
def get_trip_activities(session: sessionDeps, user: CurrentUser, trip_id: str, day: int | None = None):
    try:
        activity = crud.get_trip_activities(session, user.id, trip_id, day)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=activity,
        message="activities list!"
    )

@router.patch("/{trip_id}/activity/{activity_id}/done", response_model=APIResponse[TripActivityRead])
def set_activity_done(session: sessionDeps, user: CurrentUser, trip_id: str, activity_id: str, payload: ActivityDoneUpdate):
    try:
        activity = crud.set_activity_done(session, user.id, trip_id, activity_id, payload.is_done)
    except ValueError as e:
        raise HTTPException(status_code=403, detail=str(e))
    return APIResponse(data=activity, message="activity updated")

@router.delete("/{trip_id}/activity/{activity_id}/delete", response_model=APIResponse[None])
def delete_trip_activity(session: sessionDeps, user: CurrentUser, trip_id: str, activity_id: str):
    try:
        crud.delete_trip_activity(session, user.id, trip_id, activity_id)
    except ValueError as e:
        raise HTTPException(status_code=403, detail=str(e))
    return APIResponse(data=None, message="Activity deleted")

@router.patch("/{trip_id}/activity/{activity_id}", response_model=APIResponse[TripActivityRead])
def update_trip_activity(session: sessionDeps, user: CurrentUser, trip_id: str, activity_id: str, payload: TripActivityUpdate):
    try:
        updated_activity = crud.update_trip_activity(session, user.id, trip_id, activity_id, payload)
    except ValueError as e:
        raise HTTPException(status_code=403, detail=str(e))
    return APIResponse(data=updated_activity, message="activity updated")

