from collections.abc import Generator
import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session, SQLModel, create_engine
from sqlmodel.pool import StaticPool
from app.dependencies import get_db # Import your FastAPI session dependency
from app.main import app



TEST_SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"

engine = create_engine(TEST_SQLALCHEMY_DATABASE_URI,
                        connect_args={"check_same_thread": False}, poolclass=StaticPool)


@pytest.fixture(name="session")
def session_fixture():
    SQLModel.metadata.create_all(engine)
    with Session(engine) as session:
        yield session
    SQLModel.metadata.drop_all(engine)


@pytest.fixture(name="client")
def client_fixture(session: Session):
    def new_get_session():
        return session

    app.dependency_overrides[get_db] = new_get_session

    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()






