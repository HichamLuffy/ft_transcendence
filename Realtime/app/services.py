
from uuid import uuid4
from app.schemas import ChatMessage, Notification


messages: list[ChatMessage] = []
notifications: list[Notification] = []


async def create_chat_message(
    sender_id: str,
    conversation_id: str,
    content: str,
    participant_ids: list[str],
    manager,
):
    message = ChatMessage(
        id=str(uuid4()),
        conversation_id=conversation_id,
        sender_id=sender_id,
        content=content,
    )

    messages.append(message)

    await manager.send_to_users(
        participant_ids,
        {
            "type": "chat.message",
            "data": message.model_dump(mode="json"),
        },
    )

    return message


async def create_notification(
    receiver_id: str,
    title: str,
    body: str,
    manager,
):
    notification = Notification(
        id=str(uuid4()),
        receiver_id=receiver_id,
        title=title,
        body=body,
    )

    notifications.append(notification)

    await manager.send_personal_event(
        receiver_id,
        {
            "type": "notification.new",
            "data": notification.model_dump(mode="json"),
        },
    )

    return notification
