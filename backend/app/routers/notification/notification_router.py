
from typing import Annotated

from fastapi import APIRouter, HTTPException, Query

from app.dependencies import CurrentUser, sessionDeps
from app.models.notifications.notifications_model import (
    Notification,
    NotificationBase,
    NotificationsPaginated,
)
from app.services.notifications import notification_services as crud
from app.utils.api_response import APIResponse


router = APIRouter(
    prefix="/notifications",
    tags=["Notification"],
)



@router.get(
    "/notifications",
    response_model=APIResponse[NotificationsPaginated],
)
def read_notifications(
    session: sessionDeps,
    user: CurrentUser,
    page: Annotated[int, Query(gt=0)] = 1,
) -> APIResponse[NotificationsPaginated]:

    page_size = 10
    offset = (page - 1) * page_size

    notifications, total = crud.get_range_notifications(
        user,
        session,
        offset,
        page_size,
    )

    return APIResponse(
        data=NotificationsPaginated(
            notifications=notifications,
            total=total,
        ),
        message="ok",
    )
