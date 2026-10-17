from sqlmodel import Session, select, func
from app.models.reviews import reviews

def review_get(session: Session, index: int, id: str):
    if id:
        query = select(reviews).where(reviews.place_id == id).offset((index - 1) * 10).limit(5)
        total = int(session.exec(select(func.count()).select_from(select(reviews).where(reviews.place_id == id).subquery())).one())
    else:
        query = select(reviews).offset((index - 1) * 10).limit(5)
        total = int(session.exec(select(func.count()).select_from(select(reviews).subquery())).one())
    results = session.exec(query).all()
    return results, total

def review_create(session: Session, rating: int, comment: str, user_id: str, place_id: str):
    new_review = reviews(rating=rating, comment=comment, user_id=user_id, place_id=place_id)
    session.add(new_review)
    session.commit()
    session.refresh(new_review)
    return new_review
