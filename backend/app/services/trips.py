from sqlmodel import Session, select

from app.models.trip import Trip, TripCreate
from app.models.trip_member import TripMember, TripRole
from app.models.user import User



def create_trip(session: Session, user_id: str, trip_in: TripCreate) -> Trip:
    """
    creates a trip: first trip member role = creator in one transaction
    """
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
        raise ValueError(...)

    for member in trip.members:
        if member.user_id == user_id:
            return trip
    raise ValueError()
