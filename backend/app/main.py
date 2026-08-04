from fastapi import FastAPI
from sqlmodel import SQLModel

from app.database.db import engine
from app.routers import users, auth
import sys


app = FastAPI(title="Backend API")


@app.on_event("startup")
def on_startup():
    try:
        SQLModel.metadata.create_all(engine)
    except Exception:
        print("\n[ERROR] Could not connect to the database. Please check if your database server is running and your connection string is correct.")
        sys.exit(1)


@app.get("/")
def read_root():
    return {"message": "prizmo fen wselti?"}


app.include_router(users.router)
app.include_router(auth.router)
