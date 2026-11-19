from fastapi import APIRouter, HTTPException, Request, Response
from app.models.trip import FriendTravelerRead,  CityTravelerRead
from app.dependencies import sessionDeps, CurrentUser
import app.services.trips.trip_discovery_service as crud
from app.utils.api_response import APIResponse
from app.utils.limiter import limiter, no_api_key

router = APIRouter(prefix="/trips", tags=["Trips"])

@router.get("/friends-on-the-move", response_model=APIResponse[list[FriendTravelerRead]])
def get_friends_on_the_move(session: sessionDeps, user: CurrentUser):
    return APIResponse(
        data=crud.get_friends_on_the_move(session, user.id),
        message="friends currently traveling",
    )


@router.get("/{city_id}/travelers", response_model=APIResponse[list[CityTravelerRead]])
def get_city_travelers(city_id: str, session: sessionDeps, user: CurrentUser):
    try:
        travelers = crud.get_current_travelers_in_city(session, city_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    return APIResponse(data=travelers, message="travelers currently in this city")

@router.get("/{city_id}/visited_count", response_model=APIResponse[int], openapi_extra={"public": True}, description=(
        "Number of times a city has been visited, counting trips to this city "
        "whose start date has arrived. Returns 404 if the city doesn't exist."
    ),)
@limiter.limit("60/minute", exempt_when=no_api_key)
def get_all_city_visited(request:Request, response: Response, city_id: str, session: sessionDeps, user: CurrentUser):
    try:
        visited_Count = crud.get_all_city_visited(session, city_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    return APIResponse(data=visited_Count, message="Visited count")

@router.get("/{place_id}/place_visited_count", response_model=APIResponse[int])
def get_all_place_visited(place_id: str, session: sessionDeps, user: CurrentUser):
    try:
        visited_count = crud.get_all_place_visited(session, place_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    return APIResponse(data=visited_count, message="Visited count")
