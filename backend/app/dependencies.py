from typing import Annotated

from fastapi import Depends
from sqlmodel import Session
from app.database.db import engine


def get_db():
    with Session(engine) as session:
        yield session

sessionDeps = Annotated[Session, Depends(get_db)]




