from sqlmodel import Session, select

from app.models.trip import Trip, TripCreate
from app.models.trip_member import TripMember, TripRole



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