from fastapi import FastAPI, BackgroundTasks, Request
from sqlmodel import SQLModel, Session
from starlette.exceptions import HTTPException as StarletteHTTPException
from starlette.responses import JSONResponse, HTMLResponse
from fastapi.encoders import jsonable_encoder
from app.database.db import engine
from app.routers import users, auth, friends, place, city, conversation, reviews, visits, bucketlist
from app.routers.trips import router as trips_router
import sys
from contextlib import asynccontextmanager
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.utils import get_openapi
from app.services.email import send_email
from app.core.config import FRONTEND_URL
import asyncio
import logging
from app.services.trips.trip_notifications import notify_finished_trips
from pydantic import ValidationError
from app.routers.notification import notification_router


from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from app.utils.limiter import limiter

log = logging.getLogger(__name__)

def _run_rating_job():
    with Session(engine) as session:
        notify_finished_trips(session)

async def _rating_loop():
    while True:
        try:
            await asyncio.to_thread(_run_rating_job)
        except Exception:
            log.exception("rating job failed")
        await asyncio.sleep(3600) 

@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        with engine.connect():
            pass
    except Exception:
        print("\n[ERROR] Could not connect to the database. Please check if your database server is running and your connection string is correct.")
        sys.exit(1)
    task = asyncio.create_task(_rating_loop())
    yield
    task.cancel()
    engine.dispose()



description = """
## Authentication
All endpoints require an API key sent in the `X-API-Key` header.

Get your key from the [developer dashboard](/home).

## Rate limiting
- **60 requests per minute** per API key
- Exceeding the limit returns `429 Too Many Requests`

## Support
Questions? Email ayoubcluster@gmail.com
"""

app = FastAPI(
    title="Waypoint API",
    summary="Public API for Waypoint",
    description=description,
    version="1.0.0",
    terms_of_service="/legals/terms-of-usage",
    license_info={"name": "Proprietary"},
    openapi_tags=[
        {"name": "Waypoint API", "description": "Public endpoints. See rate limits above."},
    ],
    lifespan=lifespan,
)


app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

#No need for them right now

# app.add_middleware(CORSMiddleware,
#     allow_origins=[FRONTEND_URL],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"]
#     )

@app.exception_handler(ValidationError)
async def pydantic_validation_exception_handler(request: Request, exc: ValidationError):
    return JSONResponse(
        status_code=400,
        content=jsonable_encoder({
            "success": False,
            "message": "The input is not valid, see errors for more details. Visit docs for more details",
            "data": None,
            "errors": exc.errors()
        })
    )

@app.exception_handler(StarletteHTTPException)
async def http_exception(request: Request, exc: StarletteHTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "success": False,
            "message": exc.detail,
            "data": None,
            "errors": exc.detail
        }
    )



@app.exception_handler(RequestValidationError)
async def invaid_req_exception(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=400,
        content=jsonable_encoder({
            "success": False,
            "message": "Request is invalid",
            "data": None,
            "errors": exc.errors()
        })
    )





@app.get("/")
def read_root(bg_tasks: BackgroundTasks):
   html_content = """
    <!DOCTYPE html>
    <html>
        <head>
            <title>FastAPI</title>
        </head>
        <body>
            <a href="/docs">visit docs</a>
        </body>
    </html>
    """
   return HTMLResponse(content=html_content, status_code=200)




app.include_router(users.router)
app.include_router(auth.router)
app.include_router(friends.router)
app.include_router(trips_router)
# app.include_router(notificatio.router)

app.include_router(place.router)
app.include_router(city.router)
app.include_router(conversation.router)
app.include_router(notification_router.router)
app.include_router(reviews.router)

app.include_router(visits.router)
app.include_router(bucketlist.router)



ALLOWED_TAGS = {"Waypoint API"}

def custom_openapi():
    if app.openapi_schema:
        return app.openapi_schema

    schema = get_openapi(
        title=app.title,
        version=app.version,
        summary=app.summary,
        description=app.description,
        routes=app.routes,
        tags=app.openapi_tags,
        servers=app.servers,
        terms_of_service=app.terms_of_service,
        contact=app.contact,
        license_info=app.license_info,
    )

    filtered = {}
    for path, methods in schema["paths"].items():
        kept = {m: op for m, op in methods.items()
                if isinstance(op, dict) and op.get("public")}
        if kept:
            filtered[path] = kept
    schema["paths"] = filtered

    app.openapi_schema = schema
    return schema

# app.openapi = custom_openapi