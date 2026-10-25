from sqlmodel import Session, select
from sqlmodel import update, col, func
from app.models.trip import Trip, TripCreate, FriendTravelerRead,TripDetail, TripRead, TripUpdate, TripPublicRead, TripPublicListRead, TripCityRead, CityTravelerRead, SameDestinationTripsRead
from app.models.trip_member import TripMember, TripRole, TripMemberRead
from app.models.user import User
from app.models.trip_invitation import TripInvitation, TripInvitationCreate, InvitationStatus, TripInvitationRead, MyInvitationRead, SentInvitationRead
from app.models.trip_join_request import TripJoinRequest, JoinRequestStatus
import datetime
from datetime import datetime, timezone, date, timedelta
from sqlalchemy.exc import IntegrityError
from app.models.trip_activities import TripActivityCreate, TripActivity, TripActivityRead, TripActivityUpdate
from app.models.places import Places
from app.models.user import UserProfile
from app.services.chat.conversation import create_group_conversation, add_new_member_to_group, delete_conversation, remove_user_from_conversation
from app.models.city import City
from app.models.places import Places
from sqlalchemy.orm import selectinload, aliased
from sqlalchemy import or_, and_
from app.models.friendship import Friendship, FriendshipStatus


TRIP_PERMISSIONS: dict[str, set[TripRole]] = {
    "trip:edit": {TripRole.creator, TripRole.organizer},
    "trip:delete": {TripRole.creator},
    "trip:leave": {TripRole.organizer, TripRole.member},
    "member:remove": {TripRole.creator, TripRole.organizer},
    "role:set": {TripRole.creator},
    "role:remove": {TripRole.creator},
    "invitation:create": {TripRole.creator, TripRole.organizer},
    "invitation:approve": {TripRole.creator, TripRole.organizer},
    "trip:visibility": {TripRole.creator},
    "activity:managment": {TripRole.creator, TripRole.organizer},
}

RECENT_DECLINE_DAYS = 7

def find_overlapping_trip(
    session: Session,
    user_id: str,
    start_date: date,
    end_date: date,
    exclude_trip_id: str | None = None,
) -> Trip | None:
    query = (
        select(Trip)
        .join(TripMember, TripMember.trip_id == Trip.id)
        .where(
            TripMember.user_id == user_id,
            Trip.start_date <= end_date,   # their trip starts before mine ends
            Trip.end_date >= start_date,   # and ends after mine starts
        )
    )
    if exclude_trip_id:
        query = query.where(Trip.id != exclude_trip_id)
    return session.exec(query).first()


def assert_no_trip_overlap(
    session: Session,
    user_id: str,
    start_date: date,
    end_date: date,
    exclude_trip_id: str | None = None,
) -> None:
    conflict = find_overlapping_trip(session, user_id, start_date, end_date, exclude_trip_id)
    if conflict:
        raise ValueError(
            f'these dates overlap with your trip "{conflict.name}" '
            f"({conflict.start_date} to {conflict.end_date})"
        )

def assert_no_member_overlap(
    session: Session,
    trip_id: str,
    start_date: date,
    end_date: date,
) -> None:
    other_trip = aliased(Trip)
    other_membership = aliased(TripMember)

    row = session.exec(
        select(UserProfile.full_name, other_trip)
        .select_from(TripMember)
        .join(other_membership, other_membership.user_id == TripMember.user_id)
        .join(other_trip, other_trip.id == other_membership.trip_id)
        .join(UserProfile, UserProfile.user_id == TripMember.user_id)
        .where(
            TripMember.trip_id == trip_id,       # members of THIS trip
            other_trip.id != trip_id,            # ...who are in a DIFFERENT trip
            other_trip.start_date <= end_date,   # that overlaps the new dates
            other_trip.end_date >= start_date,
        )
    ).first()

    if row:
        full_name, conflict = row
        raise ValueError(
            f'{full_name} is already in the trip "{conflict.name}" '
            f"({conflict.start_date} to {conflict.end_date}), "
            "which overlaps with these dates"
        )


def require_permission(session: Session, trip_id: str, user_id: str, permission: str) -> TripMember:
    membership = session.exec(select(TripMember).where(
        TripMember.trip_id == trip_id,
        TripMember.user_id == user_id,
        )).first()
    if membership is None:
        raise ValueError("you are not a member of this trip")
    if membership.role not in TRIP_PERMISSIONS[permission]:
        raise ValueError ("you do not have permission to perform this action")
    return membership

def _copy_activities(session: Session, source_trip_id: str, new_trip: Trip, user_id: str) -> int:
    new_length = (new_trip.end_date - new_trip.start_date).days + 1
    source_activities = session.exec(
        select(TripActivity).where(TripActivity.trip_id == source_trip_id)
    ).all()

    copied = 0
    for a in source_activities:
        if a.day_number > new_length:   # the new trip is shorter, so skip these
            continue
        session.add(TripActivity(
            trip_id=new_trip.id,
            suggested_by_id=user_id,        # the new creator owns the copy
            day_number=a.day_number,
            time=a.time,
            title=a.title,
            description=a.description,
            category=a.category,
            tags=list(a.tags or []),
            place_id=a.place_id,
            place_name=a.place_name,
            # is_done stays False, id and created_at are regenerated
        ))
        copied += 1
    return copied

def create_trip(session: Session, user_id: str, trip_in: TripCreate) -> Trip:
    if trip_in.end_date < trip_in.start_date:
        raise ValueError("end date cannot be before start date")

    assert_no_trip_overlap(session, user_id, trip_in.start_date, trip_in.end_date)

    city = session.get(City, trip_in.destination_city_id)

    if not city:
        raise ValueError("destination city not found")

    source_trip = None
    if trip_in.copy_from_trip_id:
        source_trip = session.get(Trip, trip_in.copy_from_trip_id)
        if source_trip is None:
            raise ValueError("trip to copy not found")
        if not source_trip.is_public and not is_user_in_trip(session, source_trip.id, user_id):
            raise ValueError("you can't copy a private trip")
        if source_trip.destination_city_id != trip_in.destination_city_id:
            raise ValueError("copied activities must use the same destination")

    db_trip = Trip.model_validate(
        trip_in.model_dump(exclude={"copy_from_trip_id"}),
        update={"created_by": user_id},
    )

    session.add(db_trip)
    session.flush()

    creator_membership = TripMember(
        trip_id=db_trip.id,
        user_id=user_id,
        role=TripRole.creator,
    )

    session.add(creator_membership)
    if source_trip:
        _copy_activities(session, source_trip.id, db_trip, user_id)
    session.commit()

    session.refresh(db_trip)

    conversation = create_group_conversation(session, user_id, db_trip)

    session.exec(
        update(Trip)
        .where(Trip.id == db_trip.id)
        .values(conversation_id=conversation.id)
    )

    session.commit()

    session.refresh(db_trip)

    return db_trip


def get_user_trips(session: Session, user: User, profile_user_id: str) -> list[TripRead]:
    query = (
        select(Trip)
        .join(TripMember, TripMember.trip_id == Trip.id)
        .where(TripMember.user_id == profile_user_id)
    )
    if user.id != profile_user_id:
        query = query.where(Trip.is_public == True)
    
    return list(session.exec(query).all())


def get_trip_by_id(session: Session, trip_id: str, user_id: str) -> Trip:
    query = select(Trip).where(Trip.id == trip_id)
    trip: Trip | None = session.exec(query).first()
    if trip is None:
        raise ValueError("trip not found")

    query = select(TripMember).where(
        TripMember.trip_id == trip_id,
        TripMember.user_id == user_id,
        )
    
    membership: TripMember | None = session.exec(query).first()
    if membership is None:
        raise ValueError("you are not a member of this trip")
    return trip

def get_TripMember_by_id(session: Session, trip_id: str, user_id: str) -> TripMember:
    membership: TripMember | None = session.exec(select(TripMember).where(
        TripMember.trip_id == trip_id,
        TripMember.user_id == user_id,
        )).first()
    if membership is None:
        raise ValueError("user is not found in this trip")
    return membership

def get_trip_detail(session: Session, trip_id: str, user_id: str) -> TripDetail:
    if not is_user_in_trip(session, trip_id, user_id):
        if session.get(Trip, trip_id) is None:
            raise ValueError("trip not found")
        raise ValueError("you are not a member of this trip")

    trip = session.exec(
        select(Trip)
        .where(Trip.id == trip_id)
        .options(*_public_trips_options())
    ).one()
    
    members = [
        TripMemberRead(
            user_id=m.user_id,
            role=m.role,
            joined_at=m.joined_at,
            full_name=m.user.profile.full_name,
            image_url=m.user.profile.image_url,
        )
        for m in trip.members
    ]
    return TripDetail(
        **TripRead.model_validate(trip).model_dump(),
        members=members,
    )

def _trip_to_public_list(trip: Trip) -> TripPublicListRead | None:
    creator_membership = next(
        (m for m in trip.members if m.user_id == trip.created_by),
        None,
    )
    if creator_membership is None:
        return None

    return TripPublicListRead(
        **TripRead.model_validate(trip).model_dump(exclude={"conversation_id"}),
        member_count=len(trip.members),
        creator_full_name=creator_membership.user.profile.full_name,
        creator_image_url=creator_membership.user.profile.image_url,
        member_avatars=[m.user.profile.image_url for m in trip.members[:5]],
    )


def _public_trips_options():
    return (
        selectinload(Trip.city),
        selectinload(Trip.members)
        .selectinload(TripMember.user)
        .selectinload(User.profile),
    )

def get_trips(session: Session) -> list[TripPublicListRead]:
    query = (
        select(Trip)
        .where(Trip.is_public == True)
        .options(*_public_trips_options())
    )
    trips = session.exec(query).all()
    return [r for r in (_trip_to_public_list(t) for t in trips) if r is not None]


def is_user_in_trip(session: Session, trip_id: str, user_id: str) -> bool:
    query = select(TripMember).where(
        TripMember.trip_id == trip_id,
        TripMember.user_id == user_id,
    )
    membership = session.exec(query).first()
    return membership is not None
    


def create_invitation(session: Session, trip_id: str, inviter_id: str, payload: TripInvitationCreate) -> TripInvitationRead:
    trip = get_trip_by_id(session, trip_id, inviter_id)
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
        message=payload.message,
    )
    session.add(trip_invitation)
    session.commit()
    session.refresh(trip_invitation)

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
        raise ValueError("you are not a member of this trip")

    query = select(TripInvitation).where(
        TripInvitation.trip_id == trip_id,
        TripInvitation.status == InvitationStatus.pending,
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

def accept_invitation(session: Session, trip_id: str, invitee_id: str) -> TripMember:
    trip = session.get(Trip, trip_id)
    if trip is None:
        raise ValueError("trip not found")
    assert_no_trip_overlap(
        session, invitee_id, trip.start_date, trip.end_date, exclude_trip_id=trip_id
    )
    result = session.exec(
        update(TripInvitation).where(
            TripInvitation.trip_id == trip_id,
            TripInvitation.invitee_id == invitee_id,
            TripInvitation.status == InvitationStatus.pending,
        ).values(status=InvitationStatus.accepted, responded_at=datetime.utcnow())
    )
    if result.rowcount == 0:
        raise ValueError("invitation not found or already responded to")

    # the user is joining, so a pending join request of theirs is no longer needed
    session.exec(
        update(TripJoinRequest).where(
            TripJoinRequest.trip_id == trip_id,
            TripJoinRequest.requester_id == invitee_id,
            TripJoinRequest.status == JoinRequestStatus.pending,
        ).values(status=JoinRequestStatus.accepted, responded_at=datetime.now(timezone.utc))
    )

    # already joined through a join request: just close the stale invitation
    new_member = session.exec(select(TripMember).where(
        TripMember.trip_id == trip_id,
        TripMember.user_id == invitee_id,
    )).first()
    if new_member is not None:
        session.commit()
    else:
        new_member = TripMember(
            trip_id=trip_id,
            user_id=invitee_id,
        )
        session.add(new_member)
        try:
            session.commit()
        except IntegrityError:
            session.rollback()
            raise ValueError("user is already a member of this trip")
        session.refresh(new_member)
        conversation_id: str = session.get(Trip, trip_id).conversation_id
        try:
            add_new_member_to_group(new_member.user_id, conversation_id, session)
        except:
            # HICHAM fix this
            print("--------------------failed--------------------")
    return TripMemberRead(
        user_id=new_member.user_id,
        role=new_member.role,
        joined_at=new_member.joined_at,
        full_name=new_member.user.profile.full_name,
        image_url=new_member.user.profile.image_url,
    )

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

def get_my_invitations(session: Session, user_id: str) -> list[MyInvitationRead]:
    query = select(TripInvitation).where(
        TripInvitation.invitee_id == user_id,
        TripInvitation.status == InvitationStatus.pending,
    )
    invitations = session.exec(query).all()
    return [
        MyInvitationRead(
            id=inv.id,
            trip_id=inv.trip_id,
            trip_name=inv.trip.name,
            inviter_id=inv.inviter_id,
            inviter_full_name=inv.inviter.profile.full_name,
            inviter_image_url=inv.inviter.profile.image_url,
            message=inv.message,
            status=inv.status,
        )
        for inv in invitations
    ]

def update_trip(session: Session, trip_id: str, user_id: str, trip: TripUpdate) -> Trip:
    require_permission(session, trip_id, user_id, "trip:edit")
    current_trip = get_trip_by_id(session, trip_id, user_id)

    update_data = trip.model_dump(exclude_unset=True)
    if "is_public" in update_data:
        require_permission(session, trip_id, user_id, "trip:visibility")

    # work out the dates the trip WOULD have after the update
    new_start = update_data.get("start_date") or current_trip.start_date
    new_end = update_data.get("end_date") or current_trip.end_date

    if new_end < new_start:
        raise ValueError("end date cannot be before start date")

    dates_changed = (
        new_start != current_trip.start_date or new_end != current_trip.end_date
    )
    if dates_changed:
        assert_no_member_overlap(session, trip_id, new_start, new_end)

    for field, value in update_data.items():
        setattr(current_trip, field, value)

    session.add(current_trip)
    session.commit()
    session.refresh(current_trip)
    return current_trip

def delete_trip(session: Session, trip_id: str, user_id: str) -> None:
    require_permission(session, trip_id, user_id, "trip:delete")
    delete_conversation(get_trip_by_id(session, trip_id, user_id).conversation_id, session)
    trip = get_trip_by_id(session, trip_id, user_id)
    session.delete(trip)
    session.commit()

def remove_member_from_trip(session: Session, trip_id: str, user_id: str, target_user_id: str):
    user: TripMember = require_permission(session, trip_id, user_id, "member:remove")
    if (user.user_id == target_user_id):
        raise ValueError("You can't remove yourself dumpass")
    member_to_remove = get_TripMember_by_id(session, trip_id, target_user_id)
    if (member_to_remove.role == TripRole.creator):
        raise ValueError("You can't remove the trip cget_reator")
    if member_to_remove.role == TripRole.organizer and user.role != TripRole.creator:
        raise ValueError("Only the creator can remove an organizer")

    remove_user_from_conversation(get_trip_by_id(session, trip_id, target_user_id).conversation_id, target_user_id, session) 

    session.delete(member_to_remove)
    session.commit()

def set_Tripmember_role(session: Session, trip_id: str, user_id: str, target_user_id: str, new_role: TripRole) -> TripMemberRead:
    user: TripMember = require_permission(session, trip_id, user_id, "role:set")
    if (user.user_id == target_user_id):
        raise ValueError ("You can't change role of yourself")
    target = get_TripMember_by_id(session, trip_id, target_user_id)
    if (target.role == TripRole.creator):
        raise ValueError("You can't change creator's role")
    if (target.role == TripRole.organizer and user.role != TripRole.creator):
        raise ValueError("Only the creator can change an organizer's role")
    target.role = new_role
    session.commit()
    session.refresh(target)
    return TripMemberRead(
        user_id=target.user_id,
        role=target.role,
        joined_at=target.joined_at,
        full_name=target.user.profile.full_name,
        image_url=target.user.profile.image_url,
    )

def leave_trip(session: Session, trip_id: str, user_id: str):
    tripMember = require_permission(session, trip_id, user_id,"trip:leave")
    session.delete(tripMember)
    session.commit()


## search trips
TRIP_STATUSES = {"upcoming", "ongoing", "past"}
TRIP_SORTS = {"newest", "soonest"}
def search_public_trips(
    session: Session,
    q: str | None,
    page: int,
    page_size: int,
    date_from: date | None = None,
    date_to: date | None = None,
    destination_city_ids: list[str] | None = None,
    status: str | None = None,
    sort: str = "newest",
) -> list[TripPublicListRead]:
    if page < 1:
        raise ValueError("page must be at least 1")
    if page_size < 1 or page_size > 50:
        raise ValueError("page_size must be between 1 and 50")
    if date_from and date_to and date_from > date_to:
        raise ValueError("date_from cannot be after date_to")
    if status and status not in TRIP_STATUSES:
        raise ValueError("status must be upcoming, ongoing or past")
    if sort not in TRIP_SORTS:
        raise ValueError("sort must be newest or soonest")
    if destination_city_ids and len(destination_city_ids) > 10:
        raise ValueError("you can filter by at most 10 cities")

    query = select(Trip).where(Trip.is_public == True)

    if q and q.strip():
        query = query.where(col(Trip.name).icontains(q.strip(), autoescape=True))
    if date_from:
        query = query.where(Trip.end_date >= date_from)
    if date_to:
        query = query.where(Trip.start_date <= date_to)
    if destination_city_ids:
        query = query.where(col(Trip.destination_city_id).in_(destination_city_ids))

    if status:
        today = date.today()
        if status == "upcoming":
            query = query.where(Trip.start_date > today)
        elif status == "ongoing":
            query = query.where(Trip.start_date <= today, Trip.end_date >= today)
        else:  # past
            query = query.where(Trip.end_date < today)

    if sort == "soonest":
        order = (col(Trip.start_date).asc(), col(Trip.id))
    else:
        order = (col(Trip.created_at).desc(), col(Trip.id))

    

    query = (
        query
        .options(*_public_trips_options())
        .order_by(*order)
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    trips = session.exec(query).all()
    return [r for r in (_trip_to_public_list(t) for t in trips) if r is not None]


def get_public_trip_detail(session: Session, trip_id: str) -> TripPublicRead:
    trip = session.get(Trip, trip_id)
    if trip is None:
        raise ValueError("trip not found")
    if not trip.is_public:
        raise ValueError("This trip is private")

    members = [
        TripMemberRead(
            user_id=m.user_id,
            role=m.role,
            joined_at=m.joined_at,
            full_name=m.user.profile.full_name,
            image_url=m.user.profile.image_url,
        )
        for m in trip.members
    ]

    return TripPublicRead(
        **TripRead.model_validate(trip).model_dump(exclude={"conversation_id"}),
        member_count=len(members),
        members=members,
    )

def get_upcoming_trip(session: Session, user_id: str) -> TripRead:
    today = date.today()

    query = (
        select(Trip)
        .join(TripMember, TripMember.trip_id == Trip.id)
        .where(
            TripMember.user_id == user_id,
            Trip.start_date >= today,
        )
        .order_by(Trip.start_date.asc())
        .limit(1)
    )

    trip = session.exec(query).first()

    if trip is None:
        return None

    return TripRead.model_validate(trip)


## Activity section

def create_trip_activity(session: Session, user_id: str, trip_id: str, activity: TripActivityCreate) -> TripActivityCreate:
    member = require_permission(session, trip_id, user_id, "activity:managment")
    # if activity.place_id and activity.place_name:
    #     raise ValueError("provide either place_id or place_name, not both")
    if activity.place_id:
        place = session.get(Places, activity.place_id)
        if place is None:
            raise ValueError("place not found")
        trip = get_trip_by_id(session, trip_id, user_id)
        if place.city_id and place.city_id != trip.destination_city_id:
            raise ValueError("place is not in this trip's destination city")

    new_activity = TripActivity.model_validate(
        activity,
        update={
            "trip_id": trip_id,
            "suggested_by_id": member.user_id,
        },
    )
    session.add(new_activity)
    session.commit()
    session.refresh(new_activity)
    user: User = session.get(User, member.user_id)
    return TripActivityRead(
        **new_activity.model_dump(),
        suggested_by_full_name=user.profile.full_name,
        suggested_by_image_url=user.profile.image_url,
    )

def get_trip_activities(session: Session, user_id: str, trip_id: str, day: int | None = None) -> list[TripActivityRead]:
    trip = session.get(Trip, trip_id)
    if trip is None:
        raise ValueError("trip not found")
    if not is_user_in_trip(session, trip_id, user_id) and not trip.is_public:
        raise ValueError("you are not a member of this trip")

    query = (
        select(TripActivity, UserProfile)
        .join(
            UserProfile,
            UserProfile.user_id == TripActivity.suggested_by_id
        )
        .where(
            TripActivity.trip_id == trip_id
        )
    )

    if day is not None:
        query = query.where(
            TripActivity.day_number == day
        )

    rows = session.exec(query).all()

    result = []

    for activity, profile in rows:
        result.append(
            TripActivityRead(
                id=activity.id,
                trip_id=activity.trip_id,
                day_number=activity.day_number,
                time=activity.time,
                title=activity.title,
                description=activity.description,
                category=activity.category,
                tags=activity.tags,
                place_id=activity.place_id,
                place_name=activity.place_name,
                created_at=activity.created_at,
                suggested_by_id=activity.suggested_by_id,
                suggested_by_full_name=profile.full_name,
                suggested_by_image_url=profile.image_url,
                is_done=activity.is_done,
            )
        )

    return result

def get_activity_by_id(session: Session, trip_id: str, activitie_id: str) -> TripActivity:
    query = select(TripActivity).where(
        TripActivity.trip_id == trip_id,
        TripActivity.id == activitie_id
    )
    activitie = session.exec(query).first()
    if activitie is None:
        raise ValueError("activity not found")
    return activitie

def delete_trip_activity(session: Session, user_id: str, trip_id: str, activity_id: str):
    require_permission(session, trip_id, user_id, "activity:managment")
    activity: TripActivity = get_activity_by_id(session, trip_id, activity_id)
    session.delete(activity)
    session.commit()

def update_trip_activity(session: Session, user_id: str, trip_id: str, activity_id: str, activity: TripActivityUpdate) -> TripActivityRead:
    require_permission(session, trip_id, user_id, "activity:managment")
    current_activity = get_activity_by_id(session, trip_id, activity_id)

    update_data = activity.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(current_activity, field, value)

    if current_activity.place_id:
        place = session.get(Places, current_activity.place_id)
        if place is None:
            raise ValueError("place not found")
        trip = get_trip_by_id(session, trip_id, user_id)
        if trip is None:
            raise ValueError("trip not found")
        if place.city_id and place.city_id != trip.destination_city_id:
            raise ValueError("place is not in this trip's destination city")

    session.add(current_activity)
    session.commit()
    session.refresh(current_activity)

    user: User = session.get(User, current_activity.suggested_by_id)
    return TripActivityRead(
        **current_activity.model_dump(),
        suggested_by_full_name=user.profile.full_name,
        suggested_by_image_url=user.profile.image_url,
    )

def _activity_to_read(activity: TripActivity) -> TripActivityRead:
    profile = activity.suggested_by.profile
    return TripActivityRead(
        **activity.model_dump(),
        suggested_by_full_name=profile.full_name,
        suggested_by_image_url=profile.image_url,
    )

def set_activity_done(session: Session, user_id: str, trip_id: str, activity_id: str, is_done: bool) -> TripActivityRead:
    require_permission(session, trip_id, user_id, "activity:managment")
    trip = get_trip_by_id(session, trip_id, user_id)

    activity = get_activity_by_id(session, trip_id, activity_id)
    activity.is_done = is_done
    activity_day = trip.start_date + timedelta(days=activity.day_number - 1)
    if is_done and activity_day > date.today():
        raise ValueError("you can't mark an activity as done before its day")
    session.add(activity)
    session.commit()
    session.refresh(activity)
    return _activity_to_read(activity)


# City related services

def get_current_travelers_in_city(session: Session, city_id: str) -> list[CityTravelerRead]:
    if session.get(City, city_id) is None:
        raise ValueError("city not found")

    today = date.today()

    rows = session.exec(
        select(Trip, TripMember, UserProfile)
        .select_from(Trip)
        .join(TripMember, TripMember.trip_id == Trip.id)
        .join(UserProfile, UserProfile.user_id == TripMember.user_id)
        .where(
            Trip.destination_city_id == city_id,
            Trip.is_public == True,
            Trip.start_date <= today,
            Trip.end_date >= today,
        )
        .order_by(Trip.end_date)
    ).all()

    seen: set[str] = set()
    travelers: list[CityTravelerRead] = []
    for trip, member, profile in rows:
        if member.user_id in seen:  # same person in two overlapping trips
            continue
        seen.add(member.user_id)
        travelers.append(
            CityTravelerRead(
                user_id=member.user_id,
                full_name=profile.full_name,
                image_url=profile.image_url,
                trip_id=trip.id,
                trip_name=trip.name,
                trip_end_date=trip.end_date,
            )
        )
    return travelers

def get_all_city_visited(session: Session, city_id: str) -> int:
    if session.get(City, city_id) is None:
        raise ValueError("City not found")

    count = session.exec(
        select(func.count(func.distinct(TripMember.user_id)))
        .select_from(TripActivity)
        .join(Places, Places.id == TripActivity.place_id)
        .join(Trip, Trip.id == TripActivity.trip_id)
        .join(TripMember, TripMember.trip_id == Trip.id)
        .where(
            Places.city_id == city_id,
            TripActivity.is_done == True,
            Trip.start_date <= date.today(),
        )
    ).one()

    return count

def get_all_place_visited(session: Session, place_id: str) -> int:
    if session.get(Places, place_id) is None:
        raise ValueError("Place not found")

    count = session.exec(
        select(func.count(func.distinct(TripMember.user_id)))
        .select_from(TripActivity)
        .join(Trip, Trip.id == TripActivity.trip_id)
        .join(TripMember, TripMember.trip_id == Trip.id)
        .where(
            TripActivity.place_id == place_id,
            TripActivity.is_done == True,
            Trip.start_date <= date.today(),
        )
    ).one()

    return count

def get_user_current_trip(session: Session, user_id: str) -> TripRead:
    today = date.today()
    trip = session.exec(select(Trip)
                        .join(TripMember, TripMember.trip_id == Trip.id)
                        .where(
                            TripMember.user_id == user_id,
                            Trip.start_date <= today,
                            Trip.end_date > today
                        )
                        .order_by(Trip.start_date.desc())
                        .limit(1)
                        ).first()
    if trip is None:
        raise ValueError("no current trips")
    
    return TripRead.model_validate(trip)


def get_friends_on_the_move(session: Session, user_id: str) -> list[FriendTravelerRead]:
    today = date.today()

    # 1. my accepted friends (and the chat id of each friendship)
    friendships = session.exec(
        select(Friendship).where(
            or_(Friendship.requester_id == user_id, Friendship.addresse_id == user_id),
            Friendship.status == FriendshipStatus.ACCEPTED,
        )
    ).all()

    chat_by_friend: dict[str, str | None] = {}
    for f in friendships:
        friend_id = f.addresse_id if f.requester_id == user_id else f.requester_id
        chat_by_friend[friend_id] = f.conversation_id

    if not chat_by_friend:
        return []

    # 2. which of them are in a public trip happening today
    rows = session.exec(
        select(Trip, TripMember, UserProfile, City)
        .select_from(Trip)
        .join(TripMember, TripMember.trip_id == Trip.id)
        .join(UserProfile, UserProfile.user_id == TripMember.user_id)
        .join(City, City.id == Trip.destination_city_id)
        .where(
            col(TripMember.user_id).in_(list(chat_by_friend)),
            Trip.is_public == True,
            Trip.start_date <= today,
            Trip.end_date >= today,
        )
        .order_by(Trip.end_date)
    ).all()

    seen: set[str] = set()
    result: list[FriendTravelerRead] = []
    for trip, member, profile, city in rows:
        if member.user_id in seen:
            continue
        seen.add(member.user_id)
        result.append(FriendTravelerRead(
            user_id=member.user_id,
            full_name=profile.full_name,
            image_url=profile.image_url,
            trip_id=trip.id,
            trip_name=trip.name,
            trip_end_date=trip.end_date,
            city_id=city.id,
            city_name=city.name,
            country=city.country,
            conversation_id=chat_by_friend.get(member.user_id),
        ))
    return result

def get_sent_invitations(session: Session, user_id: str) -> list[SentInvitationRead]:
    cutoff = datetime.now(timezone.utc) - timedelta(days=RECENT_DECLINE_DAYS)
    invitations = session.exec(
        select(TripInvitation)
        .join(Trip, Trip.id == TripInvitation.trip_id)
        .where(
            TripInvitation.inviter_id == user_id,
            Trip.end_date >= date.today(),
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

def get_completed_trips_count(session: Session, user_id: str) -> int:
    return session.exec(
        select(func.count(func.distinct(Trip.id)))
        .select_from(Trip)
        .join(TripMember, TripMember.trip_id == Trip.id)
        .where(TripMember.user_id == user_id, Trip.end_date < date.today())
    ).one()


def get_trips_same_destination(session: Session, user_id: str, limit: int = 4) -> SameDestinationTripsRead:
    today = date.today()

    # destinations of my current and upcoming trips
    cities = session.exec(
        select(City.id, City.name)
        .join(Trip, Trip.destination_city_id == City.id)
        .join(TripMember, TripMember.trip_id == Trip.id)
        .where(TripMember.user_id == user_id, Trip.end_date >= today)
        .distinct()
    ).all()
    if not cities:
        return SameDestinationTripsRead(
            ongoing_count=0, upcoming_count=0, city_ids=[], city_names=[], trips=[]
        )

    city_ids = [cid for cid, _ in cities]
    city_names = [name for _, name in cities if name]

    my_trip_ids = select(TripMember.trip_id).where(TripMember.user_id == user_id)
    base = (
        Trip.is_public == True,
        col(Trip.destination_city_id).in_(city_ids),
        Trip.end_date >= today,
        col(Trip.id).not_in(my_trip_ids),   # not trips I'm already in
    )

    ongoing = session.exec(
        select(func.count()).select_from(Trip).where(*base, Trip.start_date <= today)
    ).one()
    upcoming = session.exec(
        select(func.count()).select_from(Trip).where(*base, Trip.start_date > today)
    ).one()

    trips = session.exec(
        select(Trip).where(*base)
        .options(*_public_trips_options())
        .order_by(col(Trip.start_date).asc(), col(Trip.id))
        .limit(limit)
    ).all()

    return SameDestinationTripsRead(
        ongoing_count=ongoing,
        upcoming_count=upcoming,
        city_ids=city_ids,
        city_names=city_names,
        trips=[r for r in (_trip_to_public_list(t) for t in trips) if r is not None],
    )