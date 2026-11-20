from app.models.reviews import reviewWrite, paginatedReview, reviewsRead
from app.utils.api_response import APIResponse
from app.dependencies import CurrentUser, sessionDeps
import app.services.reviews as crud
from fastapi import APIRouter, Query, HTTPException, Body
from typing import Annotated
from sqlmodel import SQLModel
# from sqlalchemy import 

router = APIRouter(prefix="/reviews", tags=["reviews"])

@router.get("/page/", response_model=APIResponse[paginatedReview])
def get_review(session: sessionDeps, user: CurrentUser, index: Annotated[int, Query(ge=1, le=100)] = 1, place_id: Annotated[str | None, Query()] = None, city_id: Annotated[str | None, Query()] = None):
    try:
        results, total = crud.review_get(session, index, place_id, city_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=paginatedReview(reviews=results, total=total),
        message="review got"
    )

@router.post("/post/", response_model=APIResponse[reviewWrite])
def create_review(session: sessionDeps, user: CurrentUser, rating: Annotated[int, Body(ge=1, le=5)], comment: Annotated[str | None, Body(max_length=500)] = None, place_id: Annotated[str, Body()] = None, city_id: Annotated[str, Body()] = None):
    try:
        results = crud.review_create(session, rating, comment, user.id, place_id, city_id)
    except ValueError as e:
        if str(e) == "target not found":
            raise HTTPException(status_code=404, detail=str(e))
        if str(e) == "duplicate detected":
            raise HTTPException(status_code=409, detail=str(e))
        raise HTTPException(status_code=400, detail=str(e))
    return APIResponse(
        data=results,
        message="review created"
    )

@router.delete("/delete/", response_model=APIResponse[reviewsRead])
def delete_review(session: sessionDeps, user: CurrentUser, place_id: Annotated[str | None, Body()] = None, city_id: Annotated[str | None, Body()] = None):
    try:
        results = crud.review_delete(session, user.id, place_id, city_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    if not results:
        raise HTTPException(status_code=404, detail="not found")
    return APIResponse(
        data=results,
        message="review deleted"
    )