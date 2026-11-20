from fastapi import APIRouter, HTTPException, Query, Request, Response
from app.dependencies import sessionDeps, CurrentUser,  CurrentUserAllowAPI
import app.services.trips.trip_activity_service as crud
from app.services.trips.trip_service import PermissionDenied
from app.utils.api_response import APIResponse
from app.models.trip_activities import TripActivityRead, TripActivityCreate, TripActivityUpdate, ActivityDoneUpdate
from app.utils.limiter import limiter, no_api_key

router = APIRouter(prefix="/trips", tags=["Trips"])


@router.post("/{trip_id}/activity/create", response_model=APIResponse[TripActivityRead], openapi_extra={"public": True}, description=(
        "Add an activity to a trip's itinerary. The category must be one of the "
        "allowed activity categories. A place can be attached with `place_id` "
        "(an existing place in the trip's destination city) or left empty; "
        "it is optional. Returns 400 if validation fails or the caller isn't "
        "allowed to edit this trip's itinerary."
    ),)
@limiter.limit("60/minute", exempt_when=no_api_key)
def create_trip_activity(request:Request, response: Response, session: sessionDeps, user: CurrentUserAllowAPI, trip_id: str, playload: TripActivityCreate):
    try:
        activity = crud.create_trip_activity(session, user.id, trip_id, playload)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=activity,
        message="activity created!"
    )

@router.get("/{trip_id}/activities", response_model=APIResponse[list[TripActivityRead]], openapi_extra={"public": True}, description=(
        "List the activities of a trip's itinerary, optionally for a single day. "
        "Each activity includes its category, tags, place and completion status."
    ),)
@limiter.limit("60/minute", exempt_when=no_api_key)
def get_trip_activities(request:Request, response: Response, session: sessionDeps, user: CurrentUserAllowAPI, trip_id: str,
                            day: int | None = Query(default=None, description="Only return activities of this trip day (1 = first day). Omit for the whole itinerary."),
        ):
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
    except PermissionDenied as e:
        raise HTTPException(status_code=403, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(data=activity, message="activity updated")

@router.delete("/{trip_id}/activity/{activity_id}/delete", response_model=APIResponse[None])
def delete_trip_activity(session: sessionDeps, user: CurrentUser, trip_id: str, activity_id: str):
    try:
        crud.delete_trip_activity(session, user.id, trip_id, activity_id)
    except PermissionDenied as e:
        raise HTTPException(status_code=403, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(data=None, message="Activity deleted")

@router.patch("/{trip_id}/activity/{activity_id}", response_model=APIResponse[TripActivityRead])
def update_trip_activity(session: sessionDeps, user: CurrentUser, trip_id: str, activity_id: str, payload: TripActivityUpdate):
    try:
        updated_activity = crud.update_trip_activity(session, user.id, trip_id, activity_id, payload)
    except PermissionDenied as e:
        raise HTTPException(status_code=403, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(data=updated_activity, message="activity updated")

