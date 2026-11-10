from fastapi.testclient import TestClient
import pytest
from app.models.user import User
from sqlmodel import Session
from  test.common import create_user, make_friends, get_relation_between



def init_users(session: Session, client: TestClient)-> list[User]:
    users: list[User] = []
    
    # main user
    user = create_user(session, client)
    users.append(user)


    # other users
    for i in range(3):
        other_user = create_user(session, email=f'email_{i}@gmail.com', full_name=f'user_{i}')
        make_friends(session, user, other_user)
        users.append(other_user)

    return users


def test_send_message(session: Session, client:TestClient):
    users: list[User] = init_users(session, client)

    conv_id = get_relation_between(session, users[0].id, users[1].id).conversation_id
    assert conv_id != None

    
    res = client.get(f"/chat/conversation?id={conv_id}")

    assert res.status_code == 200

    res_data = res.json()

    assert res_data['success'] == True
    assert res_data['message'] == 'ok'
    assert res_data['data']['id'] != None
    assert res_data['data']['name'] == users[1].profile.full_name
    assert res_data['data']['type'] == "pair"
    assert len(res_data['data']['members']) == 2

    message = {'conversation_id':conv_id, 'content':"hello world"}

    res = client.post(f'chat/message', json=message)

    assert res.status_code == 200

    res_data = res.json()
    assert res_data['success'] == True
    assert res_data['message'] == 'ok'
    assert res_data['data']['id'] != None
    assert res_data['data']['conversation_id'] == conv_id
    assert res_data['data']['sender_id'] == users[0].id
    assert res_data['data']['content'] == message['content']

    


