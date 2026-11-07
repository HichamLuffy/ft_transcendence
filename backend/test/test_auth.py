import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session, select
from app.models import User
from backend.app.models.user import UserProfile


def test_register_user_success(client: TestClient, session: Session):
    payload = {
        "email": "user@example.com",
        "password": "strongpassword123",
        "full_name": "Test User",
    }
    response = client.post("/users/register", json=payload)

    assert response.status_code == 200
    res_data = response.json()
    assert res_data["success"] is True
    assert res_data["message"] == "user created!"
    assert res_data["data"]["email"] == payload["email"]

    # Verify user persistence in the test database
    db_user = session.exec(select(User).where(User.email == payload["email"])).first()
    assert db_user is not None
    assert db_user.email == payload["email"]


def test_register_user_email_already_exists(client: TestClient, session: Session):
    # 1. Seed existing user in DB
    existing_user = User(
        email="existing@example.com",
        password_hash="hashed_password",
        full_name="Existing User",
    )
    session.add(existing_user)
    session.commit()

    # 2. Attempt duplicate registration
    payload = {
        "email": "existing@example.com",
        "password": "password123",
        "full_name": "Duplicate User",
    }
    response = client.post("/users/register", json=payload)

    assert response.status_code == 400
    res_data = response.json()
    assert res_data["success"] is False
    assert res_data["message"] == "this email is already in use"
    assert res_data["data"] is None
    assert res_data["errors"] == "this email is already in use"


@pytest.mark.parametrize(
    "payload, expected_field, expected_type",
    [
        # Missing required field: email
        (
            {"password": "password123", "full_name": "Test User"},
            "email",
            "missing",
        ),
        # Missing required field: password
        (
            {"email": "valid@example.com", "full_name": "Test User"},
            "password",
            "missing",
        ),
        # Invalid email format
        (
            {"email": "invalid-email", "password": "password123", "full_name": "Test User"},
            "email",
            "value_error",
        ),
        # Password too short (less than min_length)
        (
            {"email": "valid@example.com", "password": "stt", "full_name": "Test User"},
            "password",
            "string_too_short",
        ),
    ],
)
def test_register_user_validation_errors(
    client: TestClient, payload: dict, expected_field: str, expected_type: str
):
    response = client.post("/users/register", json=payload)

    # Asserts HTTP status code matches your custom RequestValidationError override (400)
    assert response.status_code == 400
    res_data = response.json()

    assert res_data["success"] is False
    assert res_data["message"] == "Request is invalid"
    assert res_data["data"] is None

    # Find the specific error in the exc.errors() array
    field_errors = [
        err for err in res_data["errors"] if expected_field in err["loc"]
    ]
    assert len(field_errors) > 0

    # If an error type is specified, verify it matches
    if expected_type:
        assert field_errors[0]["type"] == expected_type or expected_type in field_errors[0]["type"]



# --- LOGIN TESTS ---
def test_login_success(client: TestClient, session: Session):
    # Seed user with known password
    # Replace with your actual password hashing utility function
    from app.core.security import hash_password
    
    user = User(
        email="login@example.com",
        password_hash=hash_password("password123"),
        full_name="Login User"
        # profile=UserProfile()
    )
    session.add(user)
    session.commit()

    response = client.post(
        "/auth/login",  # Adjust path to match your router
        data={"username": "login@example.com", "password": "password123"}
    )
    assert response.status_code == 200
    assert "access_token" in response.json()


# --- PROTECTED ROUTE TESTS ---
def test_get_current_user_unauthorized(client: TestClient):
    response = client.get("/users/me")
    assert response.status_code in (401, 403)


def test_get_current_user_authorized(client: TestClient, session: Session):
    # 1. Seed user & generate token
    from app.core.security import generate_jwt_token, hash_password
    
    user = User(
        email="me@example.com",
        password_hash=hash_password("password123"),
        full_name="Me User"
    )
    session.add(user)
    session.commit()
    session.refresh(user)

    token = generate_jwt_token(user_id=user.id)

    # 2. Call endpoint with Bearer header
    response = client.get(
        "/users/me",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    assert response.json()["email"] == "me@example.com"