import app.services.visits as visits
from app.models.visits import VisitedCitiesRead, VisitedPlacesRead
from app.dependencies import sessionDeps, CurrentUser
import app.services.visits as crud
from app.utils.api_response import APIResponse
from app.models.visits import VisitedPlacesRead, VisitedCitiesRead, CityBestTimeRead
from fastapi import APIRouter, HTTPException

router = APIRouter(prefix="/visits", tags=["Visits"])

@router.get("/{user_id}/visited-cities", response_model=APIResponse[VisitedCitiesRead])
def get_visited_cities(session: sessionDeps, user: CurrentUser, user_id: str):
    try:
        cities = crud.get_visited_cities(session, user.id, user_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail="User was not found")
    
        
    return APIResponse(
        data=cities,
        message="visited cities",
    )

@router.get("/{user_id}/visited-places", response_model=APIResponse[VisitedPlacesRead])
def get_visited_places(session: sessionDeps, user: CurrentUser, user_id: str):
    try:
        places = crud.get_visited_places(session, user.id, user_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail="User was not found")    
    return APIResponse(
        data=places,
        message="visited places",
    )

@router.get("/cities/{city_id}/best-time", response_model=APIResponse[CityBestTimeRead],)
def get_city_best_time(city_id: str, session: sessionDeps, user: CurrentUser):
    try:
        result = crud.get_city_best_time(session, city_id)
    except ValueError as e:
        raise HTTPException(
            status_code=404,
            detail=str(e),
        )

    return APIResponse(
        data=result,
        message="Best time to visit city",
    )