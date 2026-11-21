from fastapi import HTTPException, APIRouter
from app.models.trip import TripMemberRead
from app.dependencies import sessionDeps, CurrentUser
import app.services.trips.trip_memebership_service as crud
from app.utils.api_response import APIResponse
from app.models.trip_invitation import TripInvitationRead, TripInvitationCreate, MyInvitationRead, SentInvitationRead
from app.models.trip_member import TripRoleUpdate
from app.models.trip_join_request import TripJoinRequestRead, TripJoinRequestCreate
from app.services.trips.trip_service import PermissionDenied


router = APIRouter(prefix="/trips", tags=["Trips"])


@router.get("/invitations", response_model=APIResponse[list[MyInvitationRead]])
def get_my_invitations(session: sessionDeps, user: CurrentUser):
    invitations = crud.get_my_invitations(session, user.id)
    return APIResponse(
        data=invitations,
        message="your pending invitations"
    )

@router.get("/{trip_id}/my-invitation", response_model=APIResponse[MyInvitationRead | None])
def get_my_trip_invitation(session: sessionDeps, user: CurrentUser, trip_id: str):
    return APIResponse(
        data=crud.get_my_trip_invitation(session, trip_id, user.id),
        message="your pending invitation for this trip",
    )

@router.get("/sent-invitations", response_model=APIResponse[list[SentInvitationRead]])
def get_sent_invitations(session: sessionDeps, user: CurrentUser):
    return APIResponse(data=crud.get_sent_invitations(session, user.id), message="invitations you sent")

@router.get("/my-join-requests", response_model=APIResponse[list[TripJoinRequestRead]])
def get_my_sent_join_requests(session: sessionDeps, user: CurrentUser):
    return APIResponse(data=crud.get_my_sent_requests(session, user.id), message="join requests you sent")

@router.get("/join-requests", response_model=APIResponse[list[TripJoinRequestRead]])
def get_pending_join_requests(session: sessionDeps, user: CurrentUser):
    requests = crud.get_pending_join_requests(
        session, user.id
    )
    return APIResponse(
        data=requests,
        message="pending join requests",
    )

@router.get("/{trip_id}/invitations", response_model=APIResponse[list[TripInvitationRead]])
def get_trip_invitations(session: sessionDeps, user: CurrentUser, trip_id: str):
    try:
        invitations = crud.get_trip_invitations(session, trip_id, user.id)
    except PermissionDenied as e:
        raise HTTPException(status_code=403, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(data=invitations, message="pending invitations")

@router.post("/{trip_id}/invitations", response_model=APIResponse[TripInvitationRead])
def create_invitation(session: sessionDeps, user: CurrentUser, trip_id:str, payload: TripInvitationCreate):
    try:
        invitation = crud.create_invitation(session, trip_id, user.id, payload)
    except PermissionDenied as e:
            raise HTTPException(status_code=403, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=invitation,
        message="invitation sent"
    )

@router.delete("/{trip_id}/invitations/{invitation_id}", response_model=APIResponse[None])
def cancel_invitation(session: sessionDeps, user: CurrentUser, trip_id: str, invitation_id: str):
    try:
        crud.cancel_invitation(session, trip_id, user.id, invitation_id)
    except PermissionDenied as e:
        raise HTTPException(status_code=403, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(data=None, message="invitation cancelled")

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

@router.get("/{trip_id}/join-requests", response_model=APIResponse[list[TripJoinRequestRead]])
def get_trip_join_requests(session: sessionDeps, user: CurrentUser, trip_id: str):
    try:
        requests = crud.get_trip_pending_join_requests(session, trip_id, user.id)
    except ValueError as e:
        raise HTTPException(status_code=403, detail=str(e))
    return APIResponse(data=requests, message="pending join requests")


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
        request = crud.create_join_request(session, trip_id, user.id, payload)
    except PermissionDenied as e:
        raise HTTPException(status_code=403, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    return APIResponse(
        data=request,
        message="join request sent",
    )

@router.post("/{trip_id}/join-requests/{request_id}/approve", response_model=APIResponse[TripMemberRead])
def approve_join_request(
    session: sessionDeps,
    user: CurrentUser,
    trip_id: str,
    request_id: str,
):
    try:
        member = crud.approve_join_request(
            session, trip_id, request_id, user.id
        )
    except PermissionDenied as e:
        raise HTTPException(status_code=403, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=409, detail=str(e))

    return APIResponse(
        data=member,
        message="join request approved",
    )


@router.post("/{trip_id}/join-requests/{request_id}/decline")
def decline_join_request(
    session: sessionDeps,
    user: CurrentUser,
    trip_id: str,
    request_id: str,
):
    try:
        crud.decline_join_request(
            session, trip_id, request_id, user.id
        )
    except PermissionDenied as e:
        raise HTTPException(status_code=403, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=409, detail=str(e))

    return APIResponse(
        data=None,
        message="join request declined",
    )

@router.delete("/{trip_id}/join-requests/{request_id}", response_model=APIResponse[None])
def cancel_join_request(session: sessionDeps, user: CurrentUser, trip_id: str, request_id: str):
    try:
        crud.cancel_join_request(session, trip_id, request_id, user.id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(data=None, message="join request cancelled")

@router.delete("/{trip_id}/members/{target_user_id}", response_model=APIResponse[None])
def remove_member_from_trip(session: sessionDeps, user: CurrentUser, trip_id: str, target_user_id: str):
    try:
        crud.remove_member_from_trip(session, trip_id, user.id, target_user_id)
    except PermissionDenied as e:
        raise HTTPException(status_code=403, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=403, detail=str(e))
    return APIResponse(data=None, message="member removed from the trip")

@router.put("/{trip_id}/members/{target_user_id}", response_model=APIResponse[TripMemberRead])
def set_Tripmember_role(session: sessionDeps, trip_id: str, user: CurrentUser, target_user_id: str, payload: TripRoleUpdate):
    try:
        target = crud.set_Tripmember_role(session, trip_id, user.id, target_user_id, payload.role)
    except PermissionDenied as e:
        raise HTTPException(status_code=403, detail=str(e))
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
