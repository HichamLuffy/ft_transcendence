"""
backend.app.services.trips.trip_membership
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Manages trip invitations, user join requests, and trip membership lifecycles
for the Waypoint platform (ft_transcendence).

Exposes operations for:
    - Issuing, canceling, and responding to trip invitations.
    - Creating, auditing, and processing trip join requests.
"""

from sqlmodel import Session, select
from sqlmodel import update
from app.models.trip import Trip
from app.models.trip_member import TripMember, TripRole, TripMemberRead
from app.models.user import User
from app.models.trip_invitation import TripInvitation, TripInvitationCreate, InvitationStatus, TripInvitationRead, MyInvitationRead, SentInvitationRead
from app.models.trip_join_request import TripJoinRequest, JoinRequestStatus, TripJoinRequestRead, TripJoinRequestCreate
from datetime import datetime, timezone, date, timedelta
from sqlalchemy.exc import IntegrityError
from app.services.chat.conversation import add_new_member_to_group
from sqlalchemy import or_, and_, exists
from app.services.trips.trip_service import *
from .trip_notifications import display_name, member_ids, notify_users
from app.models.notifications.notifications_model import NotificationType
import logging
log = logging.getLogger(__name__)

RECENT_DECLINE_DAYS = 1

def create_invitation(session: Session, trip_id: str, inviter_id: str, payload: TripInvitationCreate) -> TripInvitationRead:
    require_permission(session, trip_id, inviter_id, "invitation:create")
    trip = get_trip_by_id(session, trip_id, inviter_id)
    _require_active_trip(trip)
    lock_trip(session, trip_id)
    query = select(User).where(User.id == payload.invitee_id)
    invitee: User | None = session.exec(query).first()
    if invitee is None:
        raise ValueError("user not found")
    if is_user_in_trip(session, trip.id, invitee.id):
        raise ValueError("user is already in the trip")
    
    query = select(TripInvitation).where(
            TripInvitation.trip_id == trip.id,
            TripInvitation.invitee_id == invitee.id,
            TripInvitation.status == InvitationStatus.pending,
        )
    status: TripInvitation | None = session.exec(query).first()
    if status is not None:
        raise ValueError("user is already invited")

    trip_invitation = TripInvitation(
        trip_id=trip.id,
        invitee_id=invitee.id,
        inviter_id=inviter_id,
        message=payload.message or None,
    )
    session.add(trip_invitation)
    session.commit()
    session.refresh(trip_invitation)
    notify_users(
            session,
            [invitee.id],
            title="Trip invite",
            body=f'{display_name(session, inviter_id)} sent you invitation to join the trip "{trip.name}"',
            type_enum=NotificationType.TRIP_INVITATIONS,
            reference_id=trip_id,
        )

    return _invitation_to_read(trip_invitation)


def _invitation_to_read(invitation: TripInvitation) -> TripInvitationRead:
    return TripInvitationRead(
        id=invitation.id,
        trip_id=invitation.trip_id,
        inviter_id=invitation.inviter_id,
        invitee_id=invitation.invitee_id,
        message=invitation.message,
        status=invitation.status,
        created_at=invitation.created_at,
        responded_at=invitation.responded_at,
        invitee_full_name=invitation.invitee.profile.full_name,
        invitee_image_url=invitation.invitee.profile.image_url,
    )



def get_trip_invitations(session: Session, trip_id: str, user_id: str) -> list[TripInvitationRead]:
    if not is_user_in_trip(session, trip_id, user_id):
        raise PermissionDenied("you are not a member of this trip")

    query = select(TripInvitation).join(Trip, Trip.id == TripInvitation.trip_id).where(
        TripInvitation.trip_id == trip_id,
        TripInvitation.status == InvitationStatus.pending,
        Trip.end_date >= date.today(),
    )
    invitations = session.exec(query).all()
    return [_invitation_to_read(i) for i in invitations]




def cancel_invitation(session: Session, trip_id: str, user_id: str, invitation_id: str) -> None:
    require_permission(session, trip_id, user_id, "invitation:create")

    invitation = session.exec(select(TripInvitation).where(
        TripInvitation.id == invitation_id,
        TripInvitation.trip_id == trip_id,
        TripInvitation.status == InvitationStatus.pending,
    )).first()
    if invitation is None:
        raise ValueError("pending invitation not found")
   
    session.delete(invitation)
    session.commit()

def accept_invitation(session: Session, trip_id: str, invitee_id: str) -> TripMemberRead:
    trip = lock_trip(session, trip_id)
    if trip is None:
        raise ValueError("trip not found")
    trip_name = trip.name
    _require_active_trip(trip)
    lock_user(session, invitee_id)
    assert_no_trip_overlap(
        session, invitee_id, trip.start_date, trip.end_date, exclude_trip_id=trip_id
    )
    assert_trip_not_full(session, trip_id)

    inviter_id = session.exec(
        select(TripInvitation.inviter_id).where(
            TripInvitation.trip_id == trip_id,
            TripInvitation.invitee_id == invitee_id,
            TripInvitation.status == InvitationStatus.pending,
        )
    ).first()

    result = session.exec(
        update(TripInvitation).where(
            TripInvitation.trip_id == trip_id,
            TripInvitation.invitee_id == invitee_id,
            TripInvitation.status == InvitationStatus.pending,
        ).values(status=InvitationStatus.accepted, responded_at=datetime.now(timezone.utc))
    )
    if result.rowcount == 0:
        raise ValueError("invitation not found or already responded to")

    session.exec(
        update(TripJoinRequest).where(
            TripJoinRequest.trip_id == trip_id,
            TripJoinRequest.requester_id == invitee_id,
            TripJoinRequest.status == JoinRequestStatus.pending,
        ).values(status=JoinRequestStatus.accepted, responded_at=datetime.now(timezone.utc))
    )

    newly_joined = False
    new_member = session.exec(select(TripMember).where(
        TripMember.trip_id == trip_id,
        TripMember.user_id == invitee_id,
    )).first()
    if new_member is not None:
        session.commit()
    else:
        new_member = TripMember(trip_id=trip_id, user_id=invitee_id)
        session.add(new_member)
        try:
            session.commit()
        except IntegrityError:
            session.rollback()
            raise ValueError("user is already a member of this trip")
        session.refresh(new_member)
        newly_joined = True
        if trip.conversation_id:
            try:
                add_new_member_to_group(new_member.user_id, trip.conversation_id, session)
            except Exception:
                session.rollback()
                log.exception("could not add user to the trip conversation")

    response = TripMemberRead(
        user_id=new_member.user_id,
        role=new_member.role,
        joined_at=new_member.joined_at,
        full_name=new_member.user.profile.full_name,
        image_url=new_member.user.profile.image_url,
        last_seen=new_member.user.profile.last_seen,
    )

    if newly_joined:
        name = display_name(session, invitee_id)
        notify_users(
            session, [inviter_id],
            title="Invitation accepted",
            body=f'{name} accepted your invitation to "{trip_name}"',
            reference_id=trip_id,
        )
        notify_users(
            session, member_ids(session, trip_id),
            exclude=[invitee_id, inviter_id],
            title="New member",
            body=f'{name} joined "{trip_name}"',
            reference_id=trip_id,
        )
    return response

def decline_invitation(session: Session, trip_id: str, invitee_id: str) -> None:
    result = session.exec(
        update(TripInvitation).where(
            TripInvitation.trip_id == trip_id,
            TripInvitation.invitee_id == invitee_id,
            TripInvitation.status == InvitationStatus.pending,
        ).values(status=InvitationStatus.declined, responded_at=datetime.now(timezone.utc))
    )
    if result.rowcount == 0:
        raise ValueError("invitation not found or already responded to")
    session.commit()


def get_sent_invitations(session: Session, user_id: str) -> list[SentInvitationRead]:
    cutoff = datetime.now(timezone.utc) - timedelta(days=RECENT_DECLINE_DAYS)
    invitee_is_member = exists().where(
        TripMember.trip_id == TripInvitation.trip_id,
        TripMember.user_id == TripInvitation.invitee_id,
    )
    invitations = session.exec(
        select(TripInvitation)
        .join(Trip, Trip.id == TripInvitation.trip_id)
        .where(
            TripInvitation.inviter_id == user_id,
            Trip.end_date >= date.today(),
            ~invitee_is_member,
            or_(
                TripInvitation.status == InvitationStatus.pending,
                and_(
                    TripInvitation.status == InvitationStatus.declined,
                    TripInvitation.responded_at >= cutoff,
                ),
            ),
        )
        .order_by(TripInvitation.created_at.desc())
    ).all()

    return [
        SentInvitationRead(
            id=inv.id,
            trip_id=inv.trip_id,
            trip_name=inv.trip.name,
            invitee_id=inv.invitee_id,
            invitee_full_name=inv.invitee.profile.full_name,
            invitee_image_url=inv.invitee.profile.image_url,
            status=inv.status,
            created_at=inv.created_at,
            responded_at=inv.responded_at,
        )
        for inv in invitations
    ]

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
    trip = lock_trip(session, trip_id)
    if trip is None:
        raise ValueError("trip not found")

    _require_active_trip(trip)

    if not trip.is_public:
        raise PermissionDenied("you cannot request to join a private trip")
    assert_trip_not_full(session, trip_id)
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
        message=payload.message or None,
    )
    session.add(request)
    session.commit()
    session.refresh(request)

    notify_users(
        session, member_ids(session, trip_id, [TripRole.creator, TripRole.organizer]),
        title="New join request",
        body=f'{display_name(session, requester_id)} wants to join "{trip.name}"',
        type_enum=NotificationType.TRIP_INVITATIONS,
        reference_id=trip_id,
    )

    return _request_to_read(request)


def get_pending_join_requests(
    session: Session, user_id: str
) -> list[TripJoinRequestRead]:

    requests = session.exec(
        select(TripJoinRequest)
        .join(Trip, Trip.id == TripJoinRequest.trip_id)
        .join(
            TripMember,
            and_(
                TripMember.trip_id == TripJoinRequest.trip_id,
                TripMember.user_id == user_id,
                TripMember.role.in_(APPROVER_ROLES),
            ),
        )
        .where(
            TripJoinRequest.status == JoinRequestStatus.pending,
            Trip.end_date >= date.today(),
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
        .join(Trip, Trip.id == TripJoinRequest.trip_id)
        .where(
            TripJoinRequest.trip_id == trip_id,
            TripJoinRequest.status == JoinRequestStatus.pending,
            Trip.end_date >= date.today(),
        )
        .order_by(TripJoinRequest.created_at.desc())
    ).all()

    return [_request_to_read(request) for request in requests]


def approve_join_request(
    session: Session,
    trip_id: str,
    request_id: str,
    approver_id: str,
) -> TripMemberRead:
    trip = get_trip_by_id(session, trip_id, approver_id)
    require_permission(session, trip_id, approver_id, "invitation:approve")
    _require_active_trip(trip)
    lock_trip(session, trip_id)
    assert_trip_not_full(session, trip_id)
    trip_name, conversation_id = trip.name, trip.conversation_id

    request = session.exec(
        select(TripJoinRequest).where(
            TripJoinRequest.id == request_id,
            TripJoinRequest.trip_id == trip_id,
            TripJoinRequest.status == JoinRequestStatus.pending,
        )
    ).first()
    if request is None:
        raise ValueError("pending join request not found")
    requester_id = request.requester_id      
    lock_user(session, requester_id) 

    now = datetime.now(timezone.utc)

    # requester got into another overlapping trip since sending the request
    if has_trip_overlap(session, requester_id, trip.start_date, trip.end_date, exclude_trip_id=trip_id):
        session.exec(
            update(TripJoinRequest).where(
                TripJoinRequest.id == request_id,
                TripJoinRequest.status == JoinRequestStatus.pending,
            ).values(status=JoinRequestStatus.declined, responded_at=now, responded_by_id=approver_id)
        )
        session.commit()
        raise ValueError("this user is no longer available for these dates, the request was closed")

    # atomic claim: only one approver can flip pending -> accepted
    claimed = session.exec(
        update(TripJoinRequest).where(
            TripJoinRequest.id == request_id,
            TripJoinRequest.status == JoinRequestStatus.pending,
        ).values(status=JoinRequestStatus.accepted, responded_at=now, responded_by_id=approver_id)
    )
    if claimed.rowcount == 0:
        raise ValueError("this request was already handled")

    # a pending invitation to the same user is no longer needed
    session.exec(
        update(TripInvitation).where(
            TripInvitation.trip_id == trip_id,
            TripInvitation.invitee_id == requester_id,
            TripInvitation.status == InvitationStatus.pending,
        ).values(status=InvitationStatus.accepted, responded_at=now)
    )

    # already joined through an invitation: just close the stale request
    already_member = session.exec(
        select(TripMember.user_id).where(
            TripMember.trip_id == trip_id,
            TripMember.user_id == requester_id,
        )
    ).first()

    if already_member:
        session.commit()
        existing_member = session.exec(
            select(TripMember).where(
                TripMember.trip_id == trip_id,
                TripMember.user_id == requester_id,
            )
        ).one()
        return member_to_read(existing_member)

    new_member = TripMember(trip_id=trip_id, user_id=requester_id)
    session.add(new_member)
    try:
        session.commit()
    except IntegrityError:
        session.rollback()
        raise ValueError("user is already a member of this trip")
    session.refresh(new_member)

    # ---- everything below runs AFTER the commit: failures must never undo the approval ----
    if conversation_id:
        try:
            add_new_member_to_group(requester_id, conversation_id, session)
        except Exception:
            session.rollback()
            log.exception("could not add user to the trip conversation")

    approver_name = display_name(session, approver_id)
    requester_name = display_name(session, requester_id)

    notify_users(
        session, [requester_id],
        title="Join request approved",
        body=f'{approver_name} approved your request to join "{trip_name}"',
        type_enum=NotificationType.SYSTEM,
        reference_id=trip_id,
    )
    notify_users(
        session, member_ids(session, trip_id), exclude=[requester_id, approver_id],
        title="New member",
        body=f'{requester_name} joined "{trip_name}"',
        reference_id=trip_id,
    )

    return member_to_read(new_member)
    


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

    requester_id = request.requester_id
    claimed = session.exec(
        update(TripJoinRequest).where(
            TripJoinRequest.id == request_id,
            TripJoinRequest.status == JoinRequestStatus.pending,
        ).values(
            status=JoinRequestStatus.declined,
            responded_at=datetime.now(timezone.utc),
            responded_by_id=approver_id,
        )
    )
    if claimed.rowcount == 0:
        raise ValueError("this request was already handled")
    session.commit()
    requester_id = request.requester_id
    trip = session.get(Trip, trip_id)

    notify_users(
        session, [requester_id],
        title="Join request declined",
        body=f'Your request to join "{trip.name}" was declined',
        type_enum=NotificationType.SYSTEM,
        reference_id=trip_id,
    )



def get_my_sent_requests(session: Session, user_id: str) -> list[TripJoinRequestRead]:
    cutoff = datetime.now(timezone.utc) - timedelta(days=RECENT_DECLINE_DAYS)
    requester_is_member = exists().where(
    TripMember.trip_id == TripJoinRequest.trip_id,
    TripMember.user_id == TripJoinRequest.requester_id,
    )
    requests = session.exec(
        select(TripJoinRequest)
        .join(Trip, Trip.id == TripJoinRequest.trip_id)
        .where(
            TripJoinRequest.requester_id == user_id,
            Trip.end_date >= date.today(),
            ~requester_is_member,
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


def _my_invitation_to_read(inv: TripInvitation) -> MyInvitationRead:
    return MyInvitationRead(
        id=inv.id,
        trip_id=inv.trip_id,
        trip_name=inv.trip.name,
        inviter_id=inv.inviter_id,
        inviter_full_name=inv.inviter.profile.full_name,
        inviter_image_url=inv.inviter.profile.image_url,
        message=inv.message,
        status=inv.status,
    )


def get_my_invitations(session: Session, user_id: str) -> list[MyInvitationRead]:
    invitations = session.exec(
        select(TripInvitation)
        .join(Trip, Trip.id == TripInvitation.trip_id)
        .where(
        TripInvitation.invitee_id == user_id,
        TripInvitation.status == InvitationStatus.pending,
        Trip.end_date >= date.today(),
    ).order_by(TripInvitation.created_at.desc())).all()
    return [_my_invitation_to_read(i) for i in invitations]


def get_my_trip_invitation(session: Session, trip_id: str, user_id: str) -> MyInvitationRead | None:
    inv = session.exec(
        select(TripInvitation)
        .join(Trip, Trip.id == TripInvitation.trip_id)
        .where(
        TripInvitation.trip_id == trip_id,
        TripInvitation.invitee_id == user_id,
        TripInvitation.status == InvitationStatus.pending,
        Trip.end_date >= date.today(),
    )).first()
    return _my_invitation_to_read(inv) if inv else None