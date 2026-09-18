from trips import require_permission
from sqlmodel import Session
from app.models.trip_activities import TripActivityCreate, TripActivity


def create_trip_activity(session: Session, user_id: str, trip_id: str, activity: TripActivityCreate):
    member = require_permission(session, trip_id, user_id, "activity:create")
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
    return new_activity