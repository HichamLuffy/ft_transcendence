from sqlmodel import create_engine, Session

from app.core.config import DB_URL

url = DB_URL or "postgresql+psycopg://postgres:postgres@localhost:5432/app_db"

engine = create_engine(url, echo=True)


