from fastapi import APIRouter, File, Form, HTTPException, UploadFile, Request, Response
from app.models.trip_image import TripImageList, TripImageRead
from app.dependencies import sessionDeps, CurrentUser, CurrentUserAllowAPI
import app.services.trips.trip_image as crud
from app.utils.api_response import APIResponse
from app.utils.limiter import limiter, no_api_key
from app.services.trips.trip_service import PermissionDenied

router = APIRouter(prefix="/trips", tags=["Trip Images"])


@router.get("/{trip_id}/images", response_model=APIResponse[TripImageList], openapi_extra={"public": True}, description=(
        "List the photos uploaded to a trip, with their optional descriptions. "
        "Images are viewable by anyone, even if they aren't a member of the trip. "
        "Returns 404 if the trip doesn't exist."
    ),)
@limiter.limit("60/minute", exempt_when=no_api_key)
def list_trip_images(request:Request, response: Response, session: sessionDeps, user: CurrentUserAllowAPI, trip_id: str):
    try:
        images = crud.list_trip_images(session, trip_id, user.id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    return APIResponse(data=images, message="trip images")


@router.post("/{trip_id}/images", response_model=APIResponse[TripImageRead])
def upload_trip_image(
    session: sessionDeps,
    user: CurrentUser,
    trip_id: str,
    file: UploadFile = File(...),
    description: str | None = Form(default=None, max_length=300),
):
    try:
        image = crud.upload_image(session, trip_id, user.id, file.file, description)
    except PermissionDenied as e:
        raise HTTPException(status_code=403, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    
    return APIResponse(data=image, message="image uploaded")


@router.delete("/{trip_id}/images/{image_id}", response_model=APIResponse[None])
def delete_trip_image(session: sessionDeps, user: CurrentUser, trip_id: str, image_id: str):
    try:
        crud.delete_image(session, trip_id, image_id, user.id)
    except PermissionDenied as e:
        raise HTTPException(status_code=403, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=403, detail=str(e))
    return APIResponse(data=None, message="image deleted")