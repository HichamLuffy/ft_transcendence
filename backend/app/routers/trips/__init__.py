from fastapi import APIRouter

from .membership import router as membership_router
from .discovery import router as discovery_router
from .activities import router as activities_router
from .trips import router as trips_router
from .trip_image import router as trips_image

router = APIRouter()

router.include_router(discovery_router)
router.include_router(membership_router)
router.include_router(activities_router)
router.include_router(trips_image)
router.include_router(trips_router)