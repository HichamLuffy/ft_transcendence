import pytest
from sqlmodel import Session
from fastapi.testclient import TestClient
from app.models.user import User, UserProfile
from app.core.security import generate_jwt_token
# from starlette.testclient import TestClient as TestClient

def create_user(session: Session, client: TestClient, bad_jwt: bool = False):
    user = User(
        email="test@example.com",
        password_hash="hashed-password",
        full_name="Test User",
    )

    user.profile = UserProfile(full_name='Test User')

    session.add(user)
    session.commit()
    session.refresh(user)

    user_id = "bad id"
    if not bad_jwt:
        user_id = user.id
        
    token = generate_jwt_token(user_id)
    client.cookies.set("access_token", token)

    return user


def get_key(client: TestClient):
    res = client.get('/users/me/api_key')
    assert res.status_code == 200

    res_data = res.json()

    assert res_data['message'] == 'ok'
    assert res_data['success'] == True
    assert res_data['data']['exist'] == True
    assert res_data['data']['key'] == None


def post_key(client: TestClient) -> str:

    res = client.post('/users/me/api_key')
    assert res.status_code == 200

    res_data = res.json()

    assert res_data['message'] == 'ok'
    assert res_data['success'] == True
    assert res_data['data']['exist'] == True
    assert res_data['data']['key'] != None
    return res_data['data']['key']


def delete_key(client: TestClient):
    res = client.delete('users/me/api_key')
    
    assert res.status_code == 200

    res_data = res.json()

    assert res_data['message'] == 'ok'
    assert res_data['success'] == True
    assert res_data['data']['exist'] == False
    assert res_data['data']['key'] == None

    
def test_api_key(client: TestClient, session: Session):
    user = create_user(session, client)

    first_key = post_key(client)

    get_key(client)

    new_key = post_key(client)
    assert new_key != first_key

    delete_key(client)

    session.delete(user)


def test_api_without_authorisation(client: TestClient, session:Session):
    res = client.get("/users/me/api_key")
    assert res.status_code == 401
    data_res = res.json()
    assert data_res["success"] is False

    res = client.post("/users/me/api_key")
    assert res.status_code == 401
    data_res = res.json()
    assert data_res["success"] is False

    res = client.delete("/users/me/api_key")
    assert res.status_code == 401
    data_res = res.json()
    assert data_res["success"] is False













