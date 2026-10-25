from fastapi import APIRouter

from .membership import router as membership_router
from .discovery import router as discovery_router
from .activities import router as activities_router
from .trips import router as trips_router

router = APIRouter()

router.include_router(discovery_router)
router.include_router(membership_router)
router.include_router(activities_router)
router.include_router(trips_router)