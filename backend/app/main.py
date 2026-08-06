from fastapi import FastAPI, BackgroundTasks, Request
from sqlmodel import SQLModel
from starlette.exceptions import HTTPException as StarletteHTTPException
from starlette.responses import JSONResponse

from app.database.db import engine
from app.routers import users, auth
import sys
from contextlib import asynccontextmanager
from fastapi.exceptions import RequestValidationError

from app.services.email import send_email

@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        with engine.connect():
            pass
    except Exception:
        print("\n[ERROR] Could not connect to the database. Please check if your database server is running and your connection string is correct.")
        sys.exit(1)
    yield



app = FastAPI(title="Backend API", lifespan=lifespan)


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
        content={
            "success": False,
            "message": "Request is invalid",
            "data": None,
            "errors": exc.errors()
        }
    )





@app.get("/")
def read_root(bg_tasks: BackgroundTasks):
    bg_tasks.add_task(send_email, to="me.a.alahyane@gmail.com", # type: ignore
        subject="TEST",
        body="don't compare urself wth others, take a rest before the final exam")
    return {"message": "email was sent"}


app.include_router(users.router)
app.include_router(auth.router)
