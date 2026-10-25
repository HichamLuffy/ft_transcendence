
from datetime import date, datetime, timezone, timedelta

from sqlalchemy import update, or_, and_
from sqlalchemy.exc import IntegrityError
from sqlmodel import Session, select

from app.models.trip import Trip
from app.models.trip_member import TripMember, TripRole
from app.models.trip_invitation import TripInvitation, InvitationStatus
from app.models.user import User
from app.models.trip_join_request import (
    TripJoinRequest,
    JoinRequestStatus,
    TripJoinRequestCreate,
    TripJoinRequestRead,
)
from app.services.chat.conversation import add_new_member_to_group
from app.services.trips import require_permission, get_trip_by_id, assert_no_trip_overlap



RECENT_DECLINE_DAYS = 7

APPROVER_ROLES = {TripRole.creator, TripRole.organizer}

def _require_active_trip(trip: Trip) -> None:
    if trip.end_date < date.today():
        raise ValueError("this trip has already ended")


def _request_to_read(
    request: TripJoinRequest,
) -> TripJoinRequestRead:
    return TripJoinRequestRead(
        id=request.id,
        trip_id=request.trip_id,
        trip_name=request.trip.name,
        requester_id=request.requester_id,
        requester_full_name=request.requester.profile.full_name,
        requester_image_url=request.requester.profile.image_url,
        message=request.message,
        status=request.status,
        created_at=request.created_at,
    )


def create_join_request(
    session: Session,
    trip_id: str,
    requester_id: str,
    payload: TripJoinRequestCreate,
) -> TripJoinRequestRead:
    trip = session.get(Trip, trip_id)
    if trip is None:
        raise ValueError("trip not found")

    _require_active_trip(trip)

    if not trip.is_public:
        raise ValueError("you cannot request to join a private trip")

    if session.exec(
        select(TripMember).where(
            TripMember.trip_id == trip_id,
            TripMember.user_id == requester_id,
        )
    ).first():
        raise ValueError("you are already a member of this trip")

    assert_no_trip_overlap(session, requester_id, trip.start_date, trip.end_date, exclude_trip_id=trip_id)
    existing = session.exec(
        select(TripJoinRequest).where(
            TripJoinRequest.trip_id == trip_id,
            TripJoinRequest.requester_id == requester_id,
            TripJoinRequest.status == JoinRequestStatus.pending,
        )
    ).first()

    if existing:
        raise ValueError("you already have a pending request for this trip")

    request = TripJoinRequest(
        trip_id=trip_id,
        requester_id=requester_id,
        message=payload.message,
    )
    session.add(request)
    session.commit()
    session.refresh(request)

    return _request_to_read(request)


def get_pending_join_requests(
    session: Session, user_id: str
) -> list[TripJoinRequestRead]:
    memberships = session.exec(
        select(TripMember).where(
            TripMember.user_id == user_id,
            TripMember.role.in_(APPROVER_ROLES),
        )
    ).all()

    trip_ids = [membership.trip_id for membership in memberships]
    if not trip_ids:
        return []

    requests = session.exec(
        select(TripJoinRequest)
        .where(
            TripJoinRequest.trip_id.in_(trip_ids),
            TripJoinRequest.status == JoinRequestStatus.pending,
        )
        .order_by(TripJoinRequest.created_at.desc())
    ).all()

    return [_request_to_read(request) for request in requests]


def get_trip_pending_join_requests(
    session: Session, trip_id: str, user_id: str
) -> list[TripJoinRequestRead]:
    require_permission(session, trip_id, user_id, "invitation:approve")

    requests = session.exec(
        select(TripJoinRequest)
        .where(
            TripJoinRequest.trip_id == trip_id,
            TripJoinRequest.status == JoinRequestStatus.pending,
        )
        .order_by(TripJoinRequest.created_at.desc())
    ).all()

    return [_request_to_read(request) for request in requests]


def approve_join_request(
    session: Session,
    trip_id: str,
    request_id: str,
    approver_id: str,
) -> None:
    trip = get_trip_by_id(session, trip_id, approver_id)
    require_permission(session, trip_id, approver_id, "invitation:approve")
    _require_active_trip(trip)

    request = session.exec(
        select(TripJoinRequest).where(
            TripJoinRequest.id == request_id,
            TripJoinRequest.trip_id == trip_id,
            TripJoinRequest.status == JoinRequestStatus.pending,
        )
    ).first()

    if request is None:
        raise ValueError("pending join request not found")

    assert_no_trip_overlap(
        session, request.requester_id, trip.start_date, trip.end_date, exclude_trip_id=trip_id)

    request.status = JoinRequestStatus.accepted
    request.responded_at = datetime.now(timezone.utc)
    request.responded_by_id = approver_id

    # the user is joining, so a pending invitation to them is no longer needed
    session.exec(
        update(TripInvitation).where(
            TripInvitation.trip_id == trip_id,
            TripInvitation.invitee_id == request.requester_id,
            TripInvitation.status == InvitationStatus.pending,
        ).values(status=InvitationStatus.accepted, responded_at=datetime.now(timezone.utc))
    )

    # already joined through an invitation: just close the stale request
    if session.exec(
        select(TripMember).where(
            TripMember.trip_id == trip_id,
            TripMember.user_id == request.requester_id,
        )
    ).first():
        session.add(request)
        session.commit()
        return

    session.add(TripMember(
        trip_id=trip_id,
        user_id=request.requester_id,
    ))

    try:
        session.commit()
    except IntegrityError:
        session.rollback()
        raise ValueError("could not add user to the trip")

    if trip.conversation_id:
        try:
            add_new_member_to_group(
                request.requester_id,
                trip.conversation_id,
                session,
            )
        except Exception:
            # Log this and retry/synchronize conversation membership separately.
            pass


def decline_join_request(
    session: Session,
    trip_id: str,
    request_id: str,
    approver_id: str,
) -> None:
    require_permission(session, trip_id, approver_id, "invitation:approve")

    request = session.exec(
        select(TripJoinRequest).where(
            TripJoinRequest.id == request_id,
            TripJoinRequest.trip_id == trip_id,
            TripJoinRequest.status == JoinRequestStatus.pending,
        )
    ).first()

    if request is None:
        raise ValueError("pending join request not found")

    request.status = JoinRequestStatus.declined
    request.responded_at = datetime.now(timezone.utc)
    request.responded_by_id = approver_id
    session.add(request)
    session.commit()



def get_my_sent_requests(session: Session, user_id: str) -> list[TripJoinRequestRead]:
    cutoff = datetime.now(timezone.utc) - timedelta(days=RECENT_DECLINE_DAYS)
    requests = session.exec(
        select(TripJoinRequest)
        .join(Trip, Trip.id == TripJoinRequest.trip_id)
        .where(
            TripJoinRequest.requester_id == user_id,
            Trip.end_date >= date.today(),
            or_(
                TripJoinRequest.status == JoinRequestStatus.pending,
                and_(
                    TripJoinRequest.status == JoinRequestStatus.declined,
                    TripJoinRequest.responded_at >= cutoff,
                ),
            ),
        )
        .order_by(TripJoinRequest.created_at.desc())
    ).all()
    return [_request_to_read(r) for r in requests]


def cancel_join_request(session: Session, trip_id: str, request_id: str, user_id: str) -> None:
    request = session.exec(
        select(TripJoinRequest).where(
            TripJoinRequest.id == request_id,
            TripJoinRequest.trip_id == trip_id,
            TripJoinRequest.requester_id == user_id,      # only the sender can cancel
            TripJoinRequest.status == JoinRequestStatus.pending,
        )
    ).first()
    if request is None:
        raise ValueError("pending join request not found")
    session.delete(request)
    session.commit()