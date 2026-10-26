from sqlmodel import Session, select, func
from app.models.reviews import reviews, reviewsRead
from app.models.places import Places
from app.models.city import City
from app.services import users as crud2
from app.routers.users import ProfileOut
import math

def review_get(session: Session, index: int, id: str | None = None, city_id: str | None = None):
    if id:
        total = int(session.exec(select(func.count()).select_from(select(reviews).where(reviews.place_id == id).subquery())).one())
        query = select(reviews).where(reviews.place_id == id).order_by(reviews.created_at.desc()).offset((index - 1) * 10).limit(10)
    elif city_id:
        total = int(session.exec(select(func.count()).select_from(select(reviews).where(reviews.city_id == city_id).subquery())).one())
        query = select(reviews).where(reviews.city_id == city_id).order_by(reviews.created_at.desc()).offset((index - 1) * 10).limit(10)
    else:
        query = select(reviews).order_by(reviews.created_at.desc()).offset((index - 1) * 10).limit(10)
        total = int(session.exec(select(func.count()).select_from(select(reviews).subquery())).one())
    results = session.exec(query).all()
    review_list = []
    for element in results:
        new_review = reviewsRead(user_id=crud2.get_user_by_id(session=session, id=element.user_id), rating=element.rating, comment=element.comment, created_at=element.created_at)
        review_list.append(new_review)
    # review_list.reverse()
    total = math.ceil(total / 10)
    return review_list, total

# def review_get(session: Session, index: int, id: str | None = None):
#     base = select(reviews)
#     if id:
#         base = base.where(reviews.place_id == id)
#     total = int(session.exec(select(func.count()).select_from(base.subquery())).one())
#     rows = session.exec(
#         base.order_by(reviews.created_at.desc(), reviews.id)
#             .offset((index - 1) * 10).limit(10)
#     ).all()

#     out = []
#     for r in rows:
#         u = crud2.get_user_by_id(session, r.user_id)
#         if u is None:
#             continue
#         out.append(reviewsRead(
#             user_id=crud2.ProfileOut(id=u.id, profile=u.profile, friendship=None),
#             rating=r.rating,
#             comment=r.comment,
#             created_at=r.created_at,
#         ))
#     return out, total

def review_create(session: Session, rating: int, comment: str, user_id: str, place_id: str = None, city_id: str = None):
    new_review = reviews(rating=rating, comment=comment, user_id=user_id, place_id=place_id, city_id=city_id)
    session.add(new_review)

    if place_id:
        target = session.get(Places, place_id)
        condition = place_id == reviews.place_id
    if city_id:
        target = session.get(City, city_id)
        condition = city_id == reviews.city_id

    # avg = session.exec(select(func.avg(reviews.rating)).select_from(select(reviews).where(condition).subquery())).one()
    # count = session.exec(select(func.count()).select_from(select(reviews).where(condition).subquery())).one()

    avg, count = session.exec(select(func.avg(reviews.rating), func.count()).where(condition)).one()
    target.avg_rating = round(float(avg), 1)
    target.review_count = count

    # target.avg_rating = round(avg, 1)
    # target.review_count = count

    session.add(target)

    session.commit()
    session.refresh(new_review)
    return new_review
