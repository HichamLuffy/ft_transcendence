# Chat System

`this is a simple overview.` of how to
manages the exchange of messages between two users or within a group chat.

## Core idea

- A user can join many conversations.
- A conversation can have many users.
- A conversation has many messages.
- Each message has one sender.
- Each message can have delivery/read status per user.

## Message structure

```text
MESSAGE {
    id
    created_at
    sender_id
    conversation_id
    content
}
```

## Database structure

### Conversations

```text
CONVERSATIONS {
    id PK
    created_at
    type
    name
}
```

### Conversation members

```text
CONVERSATION_MEMBERS {
    id PK
    conversation_id FK
    user_id FK
    joined_at
    last_read_at
}
```

### Messages

```text
MESSAGES {
    id PK
    conversation_id FK
    sender_id FK
    content
    created_at
}
```

### Message status

```text
MESSAGE_STATUS {
    id PK
    message_id FK
    user_id FK
    delivered_at
    read_at
}
```

## Example flow

For one chat between Alice and Bob:

- conversations
  - id = 1
- conversation_members
  - (1, alice_id)
  - (1, bob_id)
- messages
  - id = 10, conversation_id = 1, sender_id = alice_id, content = "hi"
- message_status
  - message_id = 10, user_id = bob_id, delivered_at = ..., read_at = ...

## Message lifetime

1. The sender creates the message on the client.
2. The backend validates that the sender belongs to the conversation.
3. The message is stored in the `messages` table.
4. A delivery/read status is created for each member in the conversation.
5. If the receiver is online, the server pushes the message through the socket.
6. The receiver marks the message as delivered/read.
7. The message stays in the database as chat history.
8. Old messages can be archived or deleted later by a retention policy, not immediately after delivery.

## System design summary

### Backend

- Authentication and user identity
- Conversation management
- Message creation and retrieval
- WebSocket real-time delivery
- Delivery and read tracking
- Database access and validation

### Frontend

- Conversation list
- Chat room UI
- Message input and send action
- Real-time socket listener
- Message state synchronization
- Unread count updates

### Shared logic

- Message format
- Conversation format
- Socket event names
- Read and delivery rules
- Pagination rules


This structure keeps the system simple, scalable, and suitable for a real-time chat feature without over-engineering too early.



