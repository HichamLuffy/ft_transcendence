"""
backend.app.services.trips.trip_discovery
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Provides public feed queries, historical travel analytics, and location-based 
social intelligence for the Waypoint platform (ft_transcendence).

Exposes operations for:
    - Querying public itineraries and details.
    - Aggregating geographic stats (visited cities, active hotspots).
    - Social discovery (tracking friends currently traveling).
"""

from sqlmodel import Session, select
from sqlmodel import col, func
from app.models.trip import Trip, FriendTravelerRead, TripRead, TripPublicRead, TripPublicListRead, CityTravelerRead, SameDestinationTripsRead, BucketlistSaver, TripBucketlistPlace, TripPublicListPage
from app.models.trip_member import TripMember, TripMemberRead
from datetime import date
from app.models.trip_activities import TripActivity
from app.models.places import Places
from app.models.user import UserProfile, User
from app.models.city import City
from app.models.places import Places, PlacesRead
from app.models.bucketlist import BucketlistPlace
from sqlalchemy import or_
from app.models.friendship import Friendship, FriendshipStatus
from app.services.trips.trip_service import _public_trips_options, _trip_to_public_list, can_view_trip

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
) -> TripPublicListPage:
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

    total = session.exec(select(func.count()).select_from(query.subquery())).one()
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
    return TripPublicListPage(
        items=[r for r in (_trip_to_public_list(t) for t in trips) if r is not None],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=(total + page_size - 1) // page_size,  # integer ceil
    )



def get_public_trip_detail(session: Session, trip_id: str, user_id: str) -> TripPublicRead:
    trip = session.get(Trip, trip_id)
    if trip is None:
        raise ValueError("trip not found")
    if not can_view_trip(session, trip, user_id):
        raise ValueError("This trip is private")

    members = []
    if trip.is_public:
        members = [
            TripMemberRead(
                user_id=m.user_id,
                role=m.role,
                joined_at=m.joined_at,
                full_name=m.user.profile.full_name,
                image_url=m.user.profile.image_url,
                last_seen=m.user.profile.last_seen,
            )
            for m in trip.members
        ]

    return TripPublicRead(
        **TripRead.model_validate(trip).model_dump(exclude={"conversation_id"}),
        member_count=len(trip.members),   # count only, not the list
        members=members,
    )


def get_trip_bucketlist(session: Session, trip_id: str, user_id: str) -> list[TripBucketlistPlace]:
    trip = session.get(Trip, trip_id)
    if not trip:
        raise ValueError("Trip not found")

    is_member = session.exec(
        select(TripMember.user_id).where(
            TripMember.trip_id == trip_id, TripMember.user_id == user_id
        )
    ).first()
    if not can_view_trip(session, trip, user_id):
        raise ValueError("Only trip members can see the shared bucket list")

    # one query: places in the trip's city, saved by ANY member of this trip
    rows = session.exec(
        select(Places, BucketlistPlace.user_id, BucketlistPlace.created_at)
        .join(BucketlistPlace, BucketlistPlace.place_id == Places.id)
        .join(TripMember, TripMember.user_id == BucketlistPlace.user_id)
        .where(
            TripMember.trip_id == trip_id,
            Places.city_id == trip.destination_city_id,
        )
    ).all()

    grouped: dict = {}
    for place, saver_id, saved_at in rows:
        entry = grouped.setdefault(
            place.id, {"place": place, "saver_ids": [], "latest": saved_at}
        )
        entry["saver_ids"].append(saver_id)
        entry["latest"] = max(entry["latest"], saved_at)

    # enrich savers (same user.profile pattern as get_trip_detail)
    all_ids = {sid for e in grouped.values() for sid in e["saver_ids"]}
    users = session.exec(select(User).where(User.id.in_(all_ids))).all() if all_ids else []
    savers_by_id = {
        u.id: BucketlistSaver(
            user_id=u.id,
            full_name=u.profile.full_name,
            image_url=u.profile.image_url,
        )
        for u in users
    }

    result = []
    for e in sorted(grouped.values(), key=lambda e: (-len(e["saver_ids"]), -e["latest"].timestamp())):
        ids = sorted(e["saver_ids"], key=lambda sid: sid != user_id)  # me first
        result.append(
            TripBucketlistPlace(
                place=PlacesRead.model_validate(e["place"]),
                savers=[savers_by_id[sid] for sid in ids if sid in savers_by_id],
            )
        )
    return result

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
    today = date.today()

    from_trips = (
        select(TripMember.user_id)
        .join(Trip, Trip.id == TripMember.trip_id)
        .where(Trip.destination_city_id == city_id, Trip.end_date < today)
    )
    from_activities = (
        select(TripMember.user_id)
        .join(Trip, Trip.id == TripMember.trip_id)
        .join(TripActivity, TripActivity.trip_id == Trip.id)
        .join(Places, Places.id == TripActivity.place_id)
        .where(Places.city_id == city_id, TripActivity.is_done == True)
    )

    visitors = from_trips.union(from_activities).subquery()
    return session.exec(select(func.count()).select_from(visitors)).one()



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