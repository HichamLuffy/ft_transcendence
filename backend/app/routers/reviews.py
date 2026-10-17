from app.models.reviews import reviews, reviewsRead
from app.utils.api_response import APIResponse
from app.dependencies import CurrentUser, sessionDeps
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
def get_review(session: sessionDeps, user: CurrentUser, index: Annotated[int, Query()] = 1, id: Annotated[str | None, Query()] = None):
    try:
        results, total = crud.review_get(session=session, index=index, id=id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginatedReview(reviews=results, total=total),
        message="review got"
    )

@router.post("/", response_model=APIResponse[reviews])
def create_review(session: sessionDeps, user: CurrentUser, rating: Annotated[int, Body()], comment: Annotated[str, Body()], user_id: Annotated[str, Body()], place_id: Annotated[str, Body()]):
    try:
        results = crud.review_create(session=session, rating=rating, comment=comment, user_id=user_id, place_id=place_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=results,
        message="review created"
    )