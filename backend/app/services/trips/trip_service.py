"""
backend.app.services.trips.trip_service
~~~~~~~~~~~~~~~~~~~~~~

Core trip CRUD operations, permission checks, membership management, 
and advanced trip queries for the Waypoint platform.

"""

from sqlmodel import Session, select, func
from sqlmodel import update
from app.models.trip import Trip, TripCreate, TripDetail, TripRead, TripUpdate, TripPublicListRead, CalendarActivity, CalendarRead, CalendarTrip
from app.models.trip_member import TripMember, TripRole, TripMemberRead
from app.models.trip_image import TripImage
from app.models.user import User
from datetime import date, timedelta
from app.models.trip_activities import TripActivity
from app.models.user import UserProfile
from app.services.chat.conversation import create_group_conversation, delete_conversation, remove_user_from_conversation
from app.models.city import City
from sqlalchemy.orm import selectinload, aliased
from .trip_notifications import display_name, member_ids, notify_users
from app.models.notifications.notifications_model import NotificationType
from app.models.trip_invitation import TripInvitation, InvitationStatus
from app.utils import image_storage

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
    "image:upload": {TripRole.creator, TripRole.organizer, TripRole.member},
    "image:delete": {TripRole.creator, TripRole.organizer},
}

RECENT_DECLINE_DAYS = 7
MAX_TRIP_DAYS = 60
MAX_ADVANCE_DAYS = 730
MAX_TRIP_MEMBERS = 30

class PermissionDenied(ValueError):
    """Raised when the user is not allowed to do something (maps to HTTP 403)."""

def lock_trip(session: Session, trip_id: str) -> Trip | None:
    return session.exec(select(Trip).where(Trip.id == trip_id).with_for_update()).first()

def lock_user(session: Session, user_id: str) -> None:
    session.exec(select(User.id).where(User.id == user_id).with_for_update()).first()

def validate_trip_dates(start_date: date, end_date: date, *, check_past: bool = True) -> None:
    if end_date < start_date:
        raise ValueError("end date cannot be before start date")

    today = date.today()
    if check_past:
        if start_date < today:
            raise ValueError("start date can't be in the past")
        if start_date > today + timedelta(days=MAX_ADVANCE_DAYS):
            raise ValueError("start date is too far in the future (max 2 years ahead)")

    length = (end_date - start_date).days + 1
    if length > MAX_TRIP_DAYS:
        raise ValueError(f"a trip can't be longer than {MAX_TRIP_DAYS} days")


def assert_trip_not_full(session: Session, trip_id: str) -> None:
    count = session.exec(
        select(func.count()).select_from(TripMember).where(TripMember.trip_id == trip_id)
    ).one()
    if count >= MAX_TRIP_MEMBERS:
        raise ValueError(f"this trip is full (max {MAX_TRIP_MEMBERS} members)")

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

def has_trip_overlap(
    session: Session,
    user_id: str,
    start_date: date,
    end_date: date,
    exclude_trip_id: str | None = None,
) -> bool:
    return find_overlapping_trip(session, user_id, start_date, end_date, exclude_trip_id) is not None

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
        raise PermissionDenied("you are not a member of this trip")
    if membership.role not in TRIP_PERMISSIONS[permission]:
        raise PermissionDenied("you do not have permission to perform this action")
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
    validate_trip_dates(trip_in.start_date, trip_in.end_date)
    lock_user(session, user_id)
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
        raise PermissionDenied("you are not a member of this trip")
    return trip



def get_TripMember_by_id(session: Session, trip_id: str, user_id: str) -> TripMember:
    membership: TripMember | None = session.exec(select(TripMember).where(
        TripMember.trip_id == trip_id,
        TripMember.user_id == user_id,
        )).first()
    if membership is None:
        raise ValueError("user is not found in this trip")
    return membership

def member_to_read(m: TripMember) -> TripMemberRead:
    p = m.user.profile
    return TripMemberRead(
        user_id=m.user_id,
        role=m.role,
        joined_at=m.joined_at,
        full_name=p.full_name,
        image_url=p.image_url,
        last_seen=p.last_seen,
    )

def get_trip_detail(session: Session, trip_id: str, user_id: str) -> TripDetail:
    if not is_user_in_trip(session, trip_id, user_id):
        if session.get(Trip, trip_id) is None:
            raise ValueError("trip not found")
        raise PermissionDenied("you are not a member of this trip")

    trip = session.exec(
        select(Trip)
        .where(Trip.id == trip_id)
        .options(*_public_trips_options())
    ).one()
    
    members = [member_to_read(m) for m in trip.members]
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


def update_trip(session: Session, trip_id: str, user_id: str, trip: TripUpdate, delete_out_of_range: bool = False) -> Trip:
    require_permission(session, trip_id, user_id, "trip:edit")
    lock_trip(session, trip_id)
    current_trip = get_trip_by_id(session, trip_id, user_id)

    update_data = trip.model_dump(exclude_unset=True)
    for key in ("name", "start_date", "end_date", "is_public"):
        if key in update_data and update_data[key] is None:
            raise ValueError(f"{key} cannot be empty")
    if "is_public" in update_data and update_data["is_public"] != current_trip.is_public:
        require_permission(session, trip_id, user_id, "trip:visibility")

    # work out the dates the trip WOULD have after the update
    new_start = update_data.get("start_date") or current_trip.start_date
    new_end = update_data.get("end_date") or current_trip.end_date

    start_changed = new_start != current_trip.start_date
    validate_trip_dates(new_start, new_end, check_past=start_changed)
    if new_end != current_trip.end_date and new_end < date.today():
        raise ValueError("end date can't be in the past")

    dates_changed = (
        new_start != current_trip.start_date or new_end != current_trip.end_date
    )
    if dates_changed:
        if current_trip.end_date < date.today():
            raise ValueError("you can't change the dates of a trip that has already ended")
        assert_no_member_overlap(session, trip_id, new_start, new_end)

        orphaned = get_out_of_range_activities(session, trip_id, new_start, new_end)
        if orphaned and not delete_out_of_range:
            raise ValueError(
                f"{len(orphaned)} activities fall outside the new dates. "
                "Confirm to delete them."
            )
        for a in orphaned:
            session.delete(a)


    changes = []
    if "name" in update_data and update_data["name"] != current_trip.name:
        changes.append("name")
    if dates_changed:
        changes.append("dates")

    for field, value in update_data.items():
        setattr(current_trip, field, value)

    session.add(current_trip)
    session.commit()
    session.refresh(current_trip)
    if changes:
        notify_users(
            session,
            member_ids(session, trip_id),
            exclude=[user_id],
            title="Trip updated",
            body=f'{display_name(session, user_id)} changed the {" and ".join(changes)} of "{current_trip.name}"',
            reference_id=trip_id,
        )
    return current_trip


def delete_trip(session: Session, trip_id: str, user_id: str) -> None:
    require_permission(session, trip_id, user_id, "trip:delete")
    trip = get_trip_by_id(session, trip_id, user_id)

    trip_name = trip.name
    actor_name = display_name(session, user_id)
    recipients = member_ids(session, trip_id)
    image_keys = list(session.exec(
        select(TripImage.storage_key).where(TripImage.trip_id == trip_id)
    ).all())

    if trip.conversation_id:
        try:
            delete_conversation(trip.conversation_id, session)
        except ValueError:
            pass
    session.delete(trip)
    session.commit()

    notify_users(
        session,
        recipients,
        exclude=[user_id],
        title="Trip deleted",
        body=f'{actor_name} deleted the trip "{trip_name}"',
        reference_id=None,
    )
    for key in image_keys:
        image_storage.delete(key)


def remove_member_from_trip(session: Session, trip_id: str, user_id: str, target_user_id: str):
    user: TripMember = require_permission(session, trip_id, user_id, "member:remove")
    if (user.user_id == target_user_id):
        raise ValueError("You can't remove yourself")
    member_to_remove = get_TripMember_by_id(session, trip_id, target_user_id)
    if (member_to_remove.role == TripRole.creator):
        raise ValueError("You can't remove the trip creator")
    if member_to_remove.role == TripRole.organizer and user.role != TripRole.creator:
        raise ValueError("Only the creator can remove an organizer")

    trip = get_trip_by_id(session, trip_id, user_id)
    trip_name = trip.name
    actor_name = display_name(session, user_id)
    target_name = display_name(session, target_user_id)

    if trip.conversation_id:
        remove_user_from_conversation(trip.conversation_id, target_user_id, session)

    session.delete(member_to_remove)
    session.commit()
    notify_users(
        session,
        [target_user_id],
        title="Removed from trip",
        body=f'{actor_name} removed you from "{trip_name}"',
        type_enum=NotificationType.SYSTEM,
        reference_id=None,
    )
    notify_users(
        session,
        member_ids(session, trip_id),
        exclude=[user_id],
        title="Member removed",
        body=f'{target_name} is no longer part of "{trip_name}"',
        type_enum=NotificationType.SYSTEM,
        reference_id=trip_id,
    )


def set_Tripmember_role(session: Session, trip_id: str, user_id: str, target_user_id: str, new_role: TripRole) -> TripMemberRead:
    user: TripMember = require_permission(session, trip_id, user_id, "role:set")
    if user.user_id == target_user_id:
        raise ValueError("You can't change your own role")
    if new_role == TripRole.creator:
        raise ValueError("You can't make someone else the creator")
    target = get_TripMember_by_id(session, trip_id, target_user_id)
    if target.role == TripRole.creator:
        raise ValueError("You can't change the creator's role")
    if target.role == TripRole.organizer and user.role != TripRole.creator:
        raise ValueError("Only the creator can change an organizer's role")

    trip_name = get_trip_by_id(session, trip_id, user_id).name
    actor_name = display_name(session, user_id)
    old_role = target.role

    target.role = new_role
    session.commit()
    session.refresh(target)

    result = member_to_read(target)

    if new_role != old_role:
        if new_role == TripRole.organizer:
            body = f'{actor_name} made you an organizer of "{trip_name}"'
        else:
            body = f'{actor_name} changed your role in "{trip_name}" to member'
        notify_users(
            session, [target_user_id],
            title="Your role changed",
            body=body,
            reference_id=trip_id,
        )
    return result


def leave_trip(session: Session, trip_id: str, user_id: str):
    tripMember = require_permission(session, trip_id, user_id,"trip:leave")
    if tripMember.trip.conversation_id:
        remove_user_from_conversation(tripMember.trip.conversation_id, user_id, session)
    trip = get_trip_by_id(session, trip_id, user_id)
    trip_name = trip.name
    session.delete(tripMember)
    session.commit()
    notify_users(
        session,
        member_ids(session, trip_id),
        title="Member left",
        body=f'{display_name(session, user_id)} left "{trip_name}"',
        reference_id=trip_id,
    )



def get_upcoming_trip(session: Session, user_id: str) -> TripRead | None:
    today = date.today()

    query = (
        select(Trip)
        .join(TripMember, TripMember.trip_id == Trip.id)
        .where(
            TripMember.user_id == user_id,
            Trip.start_date > today, 
        )
        .order_by(Trip.start_date.asc())
    )

    trip = session.exec(query).first()

    if trip is None:
        return None

    return TripRead.model_validate(trip)

def get_out_of_range_activities(
    session: Session, trip_id: str, start_date: date, end_date: date
) -> list[TripActivity]:
    new_length = (end_date - start_date).days + 1
    return list(session.exec(
        select(TripActivity).where(
            TripActivity.trip_id == trip_id,
            TripActivity.day_number > new_length,
        )
    ).all())

def get_current_trip(session: Session, user_id: str) -> TripRead | None:
    today = date.today()

    trip = session.exec(
        select(Trip)
        .join(TripMember, TripMember.trip_id == Trip.id)
        .where(
            TripMember.user_id == user_id,
            Trip.start_date <= today,
            Trip.end_date >= today,      # >= so the last day still counts
        )
        .order_by(Trip.start_date.desc())
        .limit(1)
    ).first()

    if trip is None:
        return None

    return TripRead.model_validate(trip)


def get_calendar(session: Session, user_id: str) -> CalendarRead:
    trips = session.exec(
        select(Trip)
        .join(TripMember, TripMember.trip_id == Trip.id)
        .where(TripMember.user_id == user_id)
        .order_by(Trip.start_date)
    ).all()

    activities: list[TripActivity] = []
    if trips:
        activities = session.exec(
            select(TripActivity).where(TripActivity.trip_id.in_([t.id for t in trips]))
        ).all()

    return CalendarRead(
        trips=[CalendarTrip.model_validate(t) for t in trips],
        activities=[CalendarActivity.model_validate(a) for a in activities],
    )


def has_pending_invitation(session: Session, trip_id: str, user_id: str) -> bool:
    return session.exec(
        select(TripInvitation.id).where(
            TripInvitation.trip_id == trip_id,
            TripInvitation.invitee_id == user_id,
            TripInvitation.status == InvitationStatus.pending,
        )
    ).first() is not None

def can_view_trip(session: Session, trip: Trip, user_id: str) -> bool:
    """Public trip, member, or someone with a pending invitation."""
    return (
        trip.is_public
        or is_user_in_trip(session, trip.id, user_id)
        or has_pending_invitation(session, trip.id, user_id)
    )
