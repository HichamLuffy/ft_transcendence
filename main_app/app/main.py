import uuid
from fastapi import FastAPI, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.database import get_db
from app.models.user import User
from app.models import Base
from app.database import engine


Base.metadata.create_all(bind=engine)

app = FastAPI()


class UserCreate(BaseModel):
    email: str
    username: str


@app.post("/users")
def create_user(user: UserCreate, db: Session = Depends(get_db)):
    new_user = User(id=uuid.uuid4(), email=user.email, username=user.username)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user


@app.get("/users")
def list_users(db: Session = Depends(get_db)):
    return db.query(User).all()