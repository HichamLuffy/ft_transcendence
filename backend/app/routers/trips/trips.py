from fastapi import APIRouter, HTTPException, Query, Request, Response
from app.models.trip import TripCreate, TripRead, Trip, TripDetail, TripUpdate, TripPublicRead, TripPublicListRead, TripConflictRead, SameDestinationTripsRead, CalendarRead, TripBucketlistPlace, TripPublicListPage, TripViewRead, TripSummary
from app.dependencies import sessionDeps, CurrentUser, CurrentUserAllowAPI
import app.services.trips.trip_service as crud
import app.services.trips.trip_memebership_service as membership_crud
import app.services.trips.trip_activity_service as activity_crud
import app.services.trips.trip_discovery_service as discovery_crud
from app.utils.api_response import APIResponse
from datetime import date
from typing import Annotated
from app.utils.limiter import limiter, no_api_key

router = APIRouter(prefix="/trips", tags=["Trips"])

@router.post("/", response_model=APIResponse[TripRead], openapi_extra={"public": True}, description=(
        "Create a new trip owned by the authenticated user. The creator is "
        "automatically added as the trip's creator member. Trips are private "
        "by default unless made public in the payload. The destination city "
        "is fixed at creation and cannot be changed afterwards. "
        "Returns 400 if the payload breaks a business rule (e.g. invalid dates)."
    ),)
@limiter.limit("60/minute", exempt_when=no_api_key)
def create_trip(request:Request, response: Response, session: sessionDeps, user: CurrentUserAllowAPI, trip_in: TripCreate):
    try:
        trip = crud.create_trip(session, user.id, trip_in)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    return APIResponse(
        data=TripRead.model_validate(trip),
        message="trip created!"
    )


@router.get("/upcoming", response_model=APIResponse[TripRead | None])
def get_upcoming_trip(session: sessionDeps, user: CurrentUser):
    try:
        upcoming_trip = crud.get_upcoming_trip(session, user.id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    return APIResponse(
        data=upcoming_trip,
        message="upcoming trip"
    )

@router.get("/current", response_model=APIResponse[TripRead | None])
def get_current_trip(session: sessionDeps, user: CurrentUser):
    return APIResponse(data=crud.get_current_trip(session, user.id), message="current trip")

@router.get("/check-overlap", response_model=APIResponse[TripConflictRead | None])
def check_trip_overlap(session: sessionDeps, user: CurrentUser, start_date: date, end_date: date):
    try:
        crud.validate_trip_dates(start_date, end_date)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    conflict = crud.find_overlapping_trip(session, user.id, start_date, end_date)
    return APIResponse(
        data=TripConflictRead(
            trip_id=conflict.id, name=conflict.name,
            start_date=conflict.start_date, end_date=conflict.end_date,
        ) if conflict else None,
        message="overlap check",
    )


@router.get("/search", response_model=APIResponse[TripPublicListPage], openapi_extra={"public": True}, description=(
        "Search and browse public trips. Private trips are never returned. "
        "All filters are optional and can be combined. Results are paginated."
    ),)
@limiter.limit("60/minute", exempt_when=no_api_key)
def search_trips(
    request:Request, response: Response,
    session: sessionDeps,
    user: CurrentUserAllowAPI,
    q: str | None = Query(default=None, max_length=100, description="Free-text search on the trip name."),
    page: int = Query(default=1, description="Page number, starting at 1."),
    page_size: int = Query(default=10, description="Number of trips per page."),
    date_from: date | None = Query(default=None, description="Only trips that end on or after this date (YYYY-MM-DD)."),
    date_to: date | None = Query(default=None, description="Only trips that start on or before this date (YYYY-MM-DD)."),
    destination_city_ids: list[str] | None = Query(
        default=None,
        description="Filter by destination city. Repeat the parameter for several cities: `?destination_city_ids=a&destination_city_ids=b`.",
    ),
    status: str | None = Query(default=None, description="Trip status: `upcoming`, `ongoing` or `past`."),

    sort: str = Query(default="newest", description="Sort order. Default: `newest`."),  # list the other accepted values

):
    try:
        trips = discovery_crud.search_public_trips(
            session, q, page, page_size,
            date_from=date_from,
            date_to=date_to,
            destination_city_ids=destination_city_ids,
            status=status,
            sort=sort,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(data=trips, message="public trips")


@router.get("/same-destination", response_model=APIResponse[SameDestinationTripsRead])
def get_trips_same_destination(session: sessionDeps, user: CurrentUser):
    return APIResponse(
        data=discovery_crud.get_trips_same_destination(session, user.id),
        message="public trips to your destinations",
    )

@router.get("/completed-count", response_model=APIResponse[int])
def get_completed_trips_count(session: sessionDeps, user: CurrentUser):
    return APIResponse(data=discovery_crud.get_completed_trips_count(session, user.id), message="completed trips")


@router.get("/tripslist", response_model=APIResponse[list[TripPublicListRead]])
def get_trips(session: sessionDeps, user: CurrentUser):
    try:
        trips = crud.get_trips(session)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=trips,
        message="trip list"
    )

@router.get("/calendar", response_model=APIResponse[CalendarRead])
def get_my_calendar(session: sessionDeps, user: CurrentUser):
    return APIResponse(data=crud.get_calendar(session, user.id), message="calendar")

@router.get("/user/{user_id}", response_model=APIResponse[list[TripSummary]])
def get_user_trips(session: sessionDeps, user: CurrentUser, user_id: str):
    trips: list[Trip] = crud.get_user_trips(session, user, user_id)
    return APIResponse(
        data=[TripSummary.model_validate(trip) for trip in trips],
        message="list of trips"
    )

@router.get("/{trip_id}/bucketlist", response_model=APIResponse[list[TripBucketlistPlace]])
def get_trip_bucketlist(session: sessionDeps, user: CurrentUser, trip_id: str):
    try:
        result = discovery_crud.get_trip_bucketlist(session, trip_id, user.id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(data=result, message="trip bucket list")


@router.get("/{trip_id}/activities/out-of-range")
def out_of_range_count(trip_id: str, start_date: date, end_date: date, session: sessionDeps, user: CurrentUser):
    try:
        crud.require_permission(session, trip_id, user.id, "trip:edit")
        crud.validate_trip_dates(start_date, end_date, check_past=False)
    except crud.PermissionDenied as e:
        raise HTTPException(status_code=403, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return {"data": {"count": len(crud.get_out_of_range_activities(session, trip_id, start_date, end_date))}}

@router.get("/{trip_id}", response_model=APIResponse[TripDetail], openapi_extra={"public": True}, description=(
        "Get the full details of a trip: dates, destination city, theme, "
        "visibility and the member list with roles. Returns 404 if the trip "
        "doesn't exist or isn't accessible to the caller."
    ),)
@limiter.limit("60/minute", exempt_when=no_api_key)
def get_trip_by_id(request:Request, response: Response, session: sessionDeps, user: CurrentUserAllowAPI, trip_id: str):
    try:
        trip: TripDetail = crud.get_trip_detail(session, trip_id, user.id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    return APIResponse(
        data=trip,
        message="trip by id"
    )

@router.get("/{trip_id}/public", response_model=APIResponse[TripPublicRead], openapi_extra={"public:": True}, description=(
        "Read-only view of a public trip, available to anyone, including "
        "non-members: general info, destination city, members and itinerary. "
        "Returns 404 if the trip doesn't exist or is private."
    ),)
def get_public_trip(session: sessionDeps, user: CurrentUser, trip_id: str):
    try:
        trip = discovery_crud.get_public_trip_detail(session, trip_id, user.id)
    except ValueError as e:
        msg = str(e)
        raise HTTPException(
            status_code=404 if "not found" in msg else 403,
            detail=msg,
        )
    return APIResponse(data=trip, message="trip")

@router.get("/{trip_id}/view", response_model=APIResponse[TripViewRead])
def view_trip(session: sessionDeps, user: CurrentUser, trip_id: str):
    if crud.is_user_in_trip(session, trip_id, user.id):
        detail = crud.get_trip_detail(session, trip_id, user.id)
        return APIResponse(data=TripViewRead(is_member=True, member_trip=detail), message="trip")
    try:
        pub = discovery_crud.get_public_trip_detail(session, trip_id, user.id)
    except ValueError as e:
        msg = str(e)
        raise HTTPException(status_code=404 if "not found" in msg else 403, detail=msg)
    return APIResponse(data=TripViewRead(is_member=False, public_trip=pub), message="trip")

@router.patch("/{trip_id}", response_model=APIResponse[TripRead], openapi_extra={"public:":True}, description="Update a trip's information. Only authorized users can modify the trip.")
@limiter.limit("60/minute", exempt_when=no_api_key,)
def update_trip(response: Response, request: Request, session: sessionDeps, user: CurrentUserAllowAPI, trip_id: str, payload: TripUpdate, delete_out_of_range: Annotated[bool, Query(description="Confirm deletion of activities that fall outside the updated trip dates.")] = False):
    try:
        updated_trip = crud.update_trip(session, trip_id, user.id, payload, delete_out_of_range)
    except crud.PermissionDenied as e:
        raise HTTPException(status_code=403, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(data=TripRead.model_validate(updated_trip), message="Trip updated")

@router.delete("/{trip_id}", response_model=APIResponse[None],  openapi_extra={"public:":True}, description="Delete a trip. Requires trip edit permission.")
@limiter.limit("60/minute", exempt_when=no_api_key)
def delete_trip(request:Request, response:Response,  session: sessionDeps, user: CurrentUserAllowAPI, trip_id: str):
    try:
        crud.delete_trip(session, trip_id, user.id)
    except crud.PermissionDenied as e:
        raise HTTPException(status_code=403, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(data=None, message="trip deleted")


