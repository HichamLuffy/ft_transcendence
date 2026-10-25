from app.models.bucketlist import paginated_bl, bucketlist, bl_read, bl_write
# from fastapi import Session
from app.dependencies import CurrentUser
from sqlmodel import select, func, Session
from sqlalchemy import and_

def get_bl_paginated(session: Session, user: CurrentUser, index: int = 1):
    query = select(bucketlist).where(bucketlist.id == user.id)
    total = int(session.exec(select(func.count()).select_from(query.subquery())).one())
    results = list(session.exec(query.offset((index - 1) * 10)).all())
    bl_res = []
    for n in results:
        bl_res.append(bl_read(place_id=n.place_id, city_id=n.city_id, created_at=n.created_at))
    return paginated_bl(elements=bl_res, total=total)

def element_create(user_id: str, session: Session, place_id: str | None = None, city_id: str | None = None):
    new_bl_element = bucketlist(user_id=user_id, place_id=place_id, city_id=city_id)
    session.add(new_bl_element)
    session.commit()
    session.refresh(new_bl_element)
    return bl_write(place_id=place_id, city_id=city_id)

def element_delete(session: Session, id: str, user_id: str):
    element = session.exec(select(bucketlist).where(and_((bucketlist.id == id), (bucketlist.user_id == user_id))))
    if not element:
        raise ValueError("not found")
    session.delete(element)
    return bl_write(place_id=element.place_id, city_id=element.city_id)