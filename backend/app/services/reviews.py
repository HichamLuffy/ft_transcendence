from sqlmodel import Session, select, func
from app.models.reviews import reviews, reviewsRead
from app.models.places import Places
from app.models.city import City
from app.services import users as crud2
# from app.routers.users import ProfileOut
from sqlalchemy import and_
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
    total = math.ceil(total / 10)
    return review_list, total

# def review_create(session: Session, rating: int, comment: str, user_id: str, place_id: str = None, city_id: str = None):
#     new_review = reviews(rating=rating, comment=comment, user_id=user_id, place_id=place_id, city_id=city_id)

#     if place_id:
#         target = session.get(Places, place_id)
#         condition = place_id == reviews.place_id
#     if city_id:
#         target = session.get(City, city_id)
#         condition = city_id == reviews.city_id

#     session.add(new_review)
#     avg, count = session.exec(select(func.avg(reviews.rating), func.count()).where(condition)).one()
#     target.avg_rating = round(float(avg), 1)
#     target.review_count = count
#     session.add(target)
#     session.commit()
#     session.refresh(new_review)
#     return new_review


def review_create(session: Session, rating: int, comment: str, user_id: str, place_id: str = None, city_id: str = None):
    if not place_id and not city_id:
        raise ValueError("Error")
    
    if place_id:
        target = session.get(Places, place_id)
        target_col = reviews.place_id
        target_id = place_id
    if city_id:
        target = session.get(City, city_id)
        target_col = reviews.city_id
        target_id = city_id

    already = session.exec(select(reviews).where(reviews.user_id == user_id, target_col == target_id)).first()
    if already:
        raise ValueError("duplicate detected")

    new_review = reviews(rating=rating, comment=comment, user_id=user_id, place_id=place_id, city_id=city_id)
    session.add(new_review)
    session.flush()
    avg, count = session.exec(select(func.avg(reviews.rating), func.count()).where(target_col == target_id)).one()
    target.avg_rating = round(float(avg), 1)
    target.review_count = count
    session.add(target)
    session.commit()
    session.refresh(new_review)
    return reviewsRead(user_id=crud2.get_user_by_id(session, new_review.user_id), rating=new_review.rating, comment=new_review.comment, created_at=new_review.created_at)

def review_delete(session: Session, user_id: str, place_id: str | None = None, city_id: str | None = None):
    if not place_id and not city_id:
        raise ValueError("Error")
    if place_id:
        target = session.get(Places, place_id)
        target_col = reviews.place_id
        target_id = place_id
    if city_id:
        target = session.get(City, city_id)
        target_col = reviews.city_id
        target_id = city_id
    
    review = session.exec(select(reviews).where(and_(reviews.user_id == user_id, target_col == target_id))).first()

    if not review or not target:
        return None
    
    session.delete(review)
    session.flush()
    avg, count = session.exec(select(func.avg(reviews.rating), func.count()).where(target_col == target_id)).one()
    target.avg_rating = round(float(avg), 1) if avg is not None else 0
    target.review_count = count
    session.add(target)

    session.commit()
    return reviewsRead(user_id=crud2.get_user_by_id(session, review.user_id), rating=review.rating, comment=review.comment, created_at=review.created_at)
