from sqlmodel import Session, select

from app.models.trip import Trip, TripCreate, TripDetail, TripRead
from app.models.trip_member import TripMember, TripRole, TripMemberRead
from app.models.user import User



def create_trip(session: Session, user_id: str, trip_in: TripCreate) -> Trip:
    """
    creates a trip: first trip member role = creator in one transaction
    """
    if trip_in.end_date < trip_in.start_date:
        raise ValueError("end date cannot be before start date")
    db_trip = Trip.model_validate(
        trip_in,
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
    session.commit()

    session.refresh(db_trip)

    return db_trip


def get_user_trips(session: Session, user: User) -> list[Trip]:
    trips: list[Trip] =[]
    for membership in user.trip_memberships:
        trips.append(membership.trip)
    return trips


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

def get_trip_detail(session: Session, trip_id: str, user_id: str) -> TripDetail:
    trip = get_trip_by_id(session, trip_id, user_id)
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
    return TripDetail(**TripRead.model_validate(trip).model_dump(), members=members)