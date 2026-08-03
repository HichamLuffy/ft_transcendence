from fastapi import FastAPI
from sqlmodel import SQLModel

from app.database.db import engine
from app.routers import users, auth


app = FastAPI(title="Backend API")


@app.on_event("startup")
def on_startup():
    SQLModel.metadata.create_all(engine)


@app.get("/")
def read_root():
    return {"message": "Hello from FastAPI app"}


app.include_router(users.router)
app.include_router(auth.router)
