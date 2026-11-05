from app.models.reviews import reviews, reviewsRead
from app.utils.api_response import APIResponse
from app.dependencies import CurrentUser, sessionDeps
# from app.routers.users import ProfileOut
# from app.services import users as crud2
import app.services.reviews as crud
from fastapi import APIRouter, Query, HTTPException, Body
from typing import Annotated
from sqlmodel import SQLModel
# from sqlalchemy import 

router = APIRouter(prefix="/reviews", tags=["reviews"])

class paginatedReview(SQLModel):
    reviews: list[reviewsRead]
    total: int

@router.get("/page/", response_model=APIResponse[paginatedReview])
def get_review(session: sessionDeps, user: CurrentUser, index: Annotated[int, Query()] = 1, place_id: Annotated[str | None, Query()] = None, city_id: Annotated[str | None, Query()] = None):
    try:
        results, total = crud.review_get(session=session, index=index, id=place_id, city_id=city_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginatedReview(reviews=results, total=total),
        message="review got"
    )

# @router.get("/")

@router.post("/", response_model=APIResponse[reviews])
def create_review(session: sessionDeps, user: CurrentUser, rating: Annotated[int, Body()], comment: Annotated[str, Body()], place_id: Annotated[str, Body()] = None, city_id: Annotated[str, Body()] = None):
    try:
        results = crud.review_create(session=session, rating=rating, comment=comment, user_id=user.id, place_id=place_id, city_id=city_id)
    except ValueError as e:
        if str(e) == "duplicate detected":
            raise HTTPException(status_code=409, detail=str(e))
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=results,
        message="review created"
    )