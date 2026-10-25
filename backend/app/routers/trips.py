from fastapi import APIRouter, HTTPException, Query
from app.models.trip import TripCreate, FriendTravelerRead, TripRead, Trip, TripDetail, TripMemberRead, TripUpdate, TripPublicRead, TripPublicListRead, CityTravelerRead, TripConflictRead, SameDestinationTripsRead
from app.dependencies import sessionDeps, CurrentUser
import app.services.trips as crud
import app.services.trip_join_request as join_request_crud
from app.utils.api_response import APIResponse
from app.models.trip_invitation import TripInvitationRead, TripInvitationCreate, MyInvitationRead, SentInvitationRead
from app.models.trip_member import TripRoleUpdate, TripRole
from app.models.trip_activities import TripActivityRead, TripActivityCreate, TripActivityUpdate, ActivityDoneUpdate
from datetime import date
from app.models.trip_join_request import TripJoinRequestRead, TripJoinRequestCreate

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




@router.get("/tripslist", response_model=APIResponse[list[TripPublicListRead]])
def get_trips(session: sessionDeps):
    try:
        trips = crud.get_trips(session)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=trips,
        message="trip list"
    )

@router.get("/invitations", response_model=APIResponse[list[MyInvitationRead]])
def get_my_invitations(session: sessionDeps, user: CurrentUser):
    invitations = crud.get_my_invitations(session, user.id)
    return APIResponse(
        data=invitations,
        message="your pending invitations"
    )

@router.get("/search", response_model=APIResponse[list[TripPublicListRead]])
def search_trips(
    session: sessionDeps,
    user: CurrentUser,
    q: str | None = None,
    page: int = 1,
    page_size: int = 10,
    date_from: date | None = None,
    date_to: date | None = None,
    destination_city_ids: list[str] | None = Query(default=None),
    status: str | None = None,
    sort: str = "newest",
):
    try:
        trips = crud.search_public_trips(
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

@router.get("/join-requests", response_model=APIResponse[list[TripJoinRequestRead]])
def get_pending_join_requests(session: sessionDeps, user: CurrentUser):
    requests = join_request_crud.get_pending_join_requests(
        session, user.id
    )
    return APIResponse(
        data=requests,
        message="pending join requests",
    )

@router.get("/check-overlap", response_model=APIResponse[TripConflictRead | None])
def check_trip_overlap(session: sessionDeps, user: CurrentUser, start_date: date, end_date: date):
    if end_date < start_date:
        raise HTTPException(status_code=400, detail="end date cannot be before start date")
    conflict = crud.find_overlapping_trip(session, user.id, start_date, end_date)
    return APIResponse(
        data=TripConflictRead(
            trip_id=conflict.id, name=conflict.name,
            start_date=conflict.start_date, end_date=conflict.end_date,
        ) if conflict else None,
        message="overlap check",
    )

@router.get("/current", response_model=APIResponse[TripRead | None])
def get_user_current_trip(session: sessionDeps, user: CurrentUser):    
    current_trip = crud.get_user_current_trip(session, user.id)
    return APIResponse(
        data=current_trip,
        message="current trip"
    )

@router.get("/friends-on-the-move", response_model=APIResponse[list[FriendTravelerRead]])
def get_friends_on_the_move(session: sessionDeps, user: CurrentUser):
    return APIResponse(
        data=crud.get_friends_on_the_move(session, user.id),
        message="friends currently traveling",
    )

@router.get("/sent-invitations", response_model=APIResponse[list[SentInvitationRead]])
def get_sent_invitations(session: sessionDeps, user: CurrentUser):
    return APIResponse(data=crud.get_sent_invitations(session, user.id), message="invitations you sent")


@router.get("/my-join-requests", response_model=APIResponse[list[TripJoinRequestRead]])
def get_my_sent_join_requests(session: sessionDeps, user: CurrentUser):
    return APIResponse(data=join_request_crud.get_my_sent_requests(session, user.id), message="join requests you sent")

@router.get("/completed-count", response_model=APIResponse[int])
def get_completed_trips_count(session: sessionDeps, user: CurrentUser):
    return APIResponse(data=crud.get_completed_trips_count(session, user.id), message="completed trips")


@router.get("/same-destination", response_model=APIResponse[SameDestinationTripsRead])
def get_trips_same_destination(session: sessionDeps, user: CurrentUser):
    return APIResponse(
        data=crud.get_trips_same_destination(session, user.id),
        message="public trips to your destinations",
    )

@router.get("/user/{user_id}", response_model=APIResponse[list[TripRead]])
def get_user_trips(session: sessionDeps, user: CurrentUser, user_id: str):
    trips: list[Trip] = crud.get_user_trips(session, user, user_id)
    return APIResponse(
        data=[TripRead.model_validate(trip) for trip in trips],
        message="list of trips"
    )

@router.get("/{city_id}/travelers", response_model=APIResponse[list[CityTravelerRead]])
def get_city_travelers(city_id: str, session: sessionDeps, user: CurrentUser):
    try:
        travelers = crud.get_current_travelers_in_city(session, city_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    return APIResponse(data=travelers, message="travelers currently in this city")

@router.get("/{city_id}/visited_count", response_model=APIResponse[int])
def get_all_city_visited(city_id: str, session: sessionDeps, user: CurrentUser):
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






@router.get("/{trip_id}/public", response_model=APIResponse[TripPublicRead])
def get_public_trip(session: sessionDeps, user: CurrentUser, trip_id: str):
    try:
        trip = crud.get_public_trip_detail(session, trip_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    return APIResponse(data=trip, message="trip details")

@router.get("/{trip_id}", response_model=APIResponse[TripDetail])
def get_trip_by_id(session: sessionDeps, user: CurrentUser, trip_id: str):
    try:
        trip: TripDetail = crud.get_trip_detail(session, trip_id, user.id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    return APIResponse(
        data=trip,
        message="trip by id"
    )

@router.post("/{trip_id}/invitations", response_model=APIResponse[TripInvitationRead])
def create_invitation(session: sessionDeps, user: CurrentUser, trip_id:str, payload: TripInvitationCreate):
    try:
        invitation = crud.create_invitation(session, trip_id, user.id, payload)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=invitation,
        message="invitation sent"
    )


@router.get("/{trip_id}/invitations", response_model=APIResponse[list[TripInvitationRead]])
def get_trip_invitations(session: sessionDeps, user: CurrentUser, trip_id: str):
    try:
        invitations = crud.get_trip_invitations(session, trip_id, user.id)
    except ValueError as e:
        raise HTTPException(status_code=403, detail=str(e))
    return APIResponse(data=invitations, message="pending invitations")

@router.delete("/{trip_id}/invitations/{invitation_id}", response_model=APIResponse[None])
def cancel_invitation(session: sessionDeps, user: CurrentUser, trip_id: str, invitation_id: str):
    try:
        crud.cancel_invitation(session, trip_id, user.id, invitation_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(data=None, message="invitation cancelled")

@router.get("/{trip_id}/join-requests", response_model=APIResponse[list[TripJoinRequestRead]])
def get_trip_join_requests(session: sessionDeps, user: CurrentUser, trip_id: str):
    try:
        requests = join_request_crud.get_trip_pending_join_requests(session, trip_id, user.id)
    except ValueError as e:
        raise HTTPException(status_code=403, detail=str(e))
    return APIResponse(data=requests, message="pending join requests")

@router.post("/{trip_id}/accept_invitation", response_model=APIResponse[TripMemberRead])
def accept_invitation(session: sessionDeps, user: CurrentUser, trip_id: str):
    try:
        new_member = crud.accept_invitation(session, trip_id, user.id)
        
    except ValueError as e:
        raise HTTPException(status_code=409, detail=str(e))
    return APIResponse(data=new_member,
                        message="invitation accepted!")


@router.post("/{trip_id}/decline_invitation", response_model=APIResponse[None])
def decline_invitation(session: sessionDeps, user: CurrentUser, trip_id: str):
    try:
        crud.decline_invitation(session, trip_id, user.id)
    except ValueError as e:
        raise HTTPException(status_code=409, detail=str(e))
    return APIResponse(data=None, message="invitation declined")

@router.post("/{trip_id}/join-requests/{request_id}/approve")
def approve_join_request(
    session: sessionDeps,
    user: CurrentUser,
    trip_id: str,
    request_id: str,
):
    try:
        join_request_crud.approve_join_request(
            session, trip_id, request_id, user.id
        )
    except ValueError as e:
        raise HTTPException(status_code=409, detail=str(e))

    return APIResponse(
        data=None,
        message="join request approved",
    )

@router.post(
    "/{trip_id}/join-requests",
    response_model=APIResponse[TripJoinRequestRead],
)
def create_join_request(
    session: sessionDeps,
    user: CurrentUser,
    trip_id: str,
    payload: TripJoinRequestCreate,
):
    try:
        request = join_request_crud.create_join_request(session, trip_id, user.id, payload)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    return APIResponse(
        data=request,
        message="join request sent",
    )





@router.post("/{trip_id}/join-requests/{request_id}/decline")
def decline_join_request(
    session: sessionDeps,
    user: CurrentUser,
    trip_id: str,
    request_id: str,
):
    try:
        join_request_crud.decline_join_request(
            session, trip_id, request_id, user.id
        )
    except ValueError as e:
        raise HTTPException(status_code=409, detail=str(e))

    return APIResponse(
        data=None,
        message="join request declined",
    )

@router.delete("/{trip_id}/join-requests/{request_id}", response_model=APIResponse[None])
def cancel_join_request(session: sessionDeps, user: CurrentUser, trip_id: str, request_id: str):
    try:
        join_request_crud.cancel_join_request(session, trip_id, request_id, user.id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(data=None, message="join request cancelled")

@router.patch("/{trip_id}", response_model=APIResponse[TripRead])
def update_trip(session: sessionDeps, user: CurrentUser, trip_id: str, payload: TripUpdate):
    try:
        updated_trip = crud.update_trip(session, trip_id, user.id, payload)
    except ValueError as e:
        raise HTTPException(status_code=403, detail=str(e))
    return APIResponse(data=TripRead.model_validate(updated_trip), message="Trip updated")

@router.delete("/{trip_id}", response_model=APIResponse[None])
def delete_trip(session: sessionDeps, user: CurrentUser, trip_id: str):
    try:
        crud.delete_trip(session, trip_id, user.id)
    except ValueError as e:
        raise HTTPException(status_code=403, detail=str(e))
    return APIResponse(data=None, message="trip deleted")

@router.patch("/{trip_id}/activity/{activity_id}/done", response_model=APIResponse[TripActivityRead])
def set_activity_done(session: sessionDeps, user: CurrentUser, trip_id: str, activity_id: str, payload: ActivityDoneUpdate):
    try:
        activity = crud.set_activity_done(session, user.id, trip_id, activity_id, payload.is_done)
    except ValueError as e:
        raise HTTPException(status_code=403, detail=str(e))
    return APIResponse(data=activity, message="activity updated")

@router.delete("/{trip_id}/members/{target_user_id}", response_model=APIResponse[None])
def remove_member_from_trip(session: sessionDeps, user: CurrentUser, trip_id: str, target_user_id: str):
    try:
        crud.remove_member_from_trip(session, trip_id, user.id, target_user_id)
    except ValueError as e:
        raise HTTPException(status_code=403, detail=str(e))
    return APIResponse(data=None, message="member removed from the trip")

@router.put("/{trip_id}/members/{target_user_id}", response_model=APIResponse[TripMemberRead])
def set_Tripmember_role(session: sessionDeps, trip_id: str, user: CurrentUser, target_user_id: str, payload: TripRoleUpdate):
    try:
        target = crud.set_Tripmember_role(session, trip_id, user.id, target_user_id, payload.role)
    except ValueError as e:
        raise HTTPException(status_code=403, detail=str(e))
    return APIResponse(data=target, message="member role has been updated")


@router.delete("/{trip_id}/leave", response_model=APIResponse[None])
def leave_trip(session: sessionDeps, trip_id: str, user:CurrentUser):
    try:
        crud.leave_trip(session, trip_id, user.id)
    except ValueError as e:
        raise HTTPException(status_code=403, detail=str(e))
    return APIResponse(data=None, message="you just leave the trip")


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


