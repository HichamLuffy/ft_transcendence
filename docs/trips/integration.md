# Trips Module Integration

## Purpose

This document describes how the Trips module communicates with other modules and services.

The project uses a Modular Monolith architecture.

Communication between internal modules happens through service calls.

Communication with the Live Service happens through fire-and-forget REST requests.

The Trips module does not use a message broker.

---

# Dependencies

The Trips module depends on:

## Users Module

Used to:

- Validate users.
- Validate permissions.

---

## Places Module

Used to:

- Validate destination places.
- Validate activity places.

---

## Messaging Module

Used to:

- Create trip conversations.
- Retrieve conversation information.

The Messaging module owns conversations.

Trips only stores the conversation_id.

---

## Live Service

The Live Service is responsible for:

- Live updates
- Online synchronization
- Real-time notifications

After a successful database transaction, the Trips module sends a fire-and-forget HTTP request.

The request is not part of the database transaction.

Failure to notify the Live Service must not roll back the transaction.

---

# Integration Actions

## Trip Created

Triggered after:

- Transaction committed.

REST Request

POST /live/trips/created

Payload

```json
{
    "tripId":"...",
    "creatorId":"...",
    "destinationPlaceId":"..."
}
```

---

## Trip Updated

POST /live/trips/updated

Payload

```json
{
    "tripId":"..."
}
```

---

## Trip Deleted

POST /live/trips/deleted

Payload

```json
{
    "tripId":"..."
}
```

---

## Member Added

POST /live/trips/member-added

Payload

```json
{
    "tripId":"...",
    "userId":"..."
}
```

---

## Member Removed

POST /live/trips/member-removed

Payload

```json
{
    "tripId":"...",
    "userId":"..."
}
```

---

## Invitation Created

POST /live/trips/invitation-created

Payload

```json
{
    "tripId":"...",
    "inviteeId":"...",
    "inviterId":"..."
}
```

---

## Invitation Accepted

POST /live/trips/invitation-accepted

Payload

```json
{
    "tripId":"...",
    "userId":"..."
}
```

---

## Invitation Declined

POST /live/trips/invitation-declined

Payload

```json
{
    "tripId":"...",
    "userId":"..."
}
```

---

## Activity Created

POST /live/trips/activity-created

Payload

```json
{
    "tripId":"...",
    "activityId":"..."
}
```

---

## Activity Updated

POST /live/trips/activity-updated

Payload

```json
{
    "tripId":"...",
    "activityId":"..."
}
```

---

## Activity Deleted

POST /live/trips/activity-deleted

Payload

```json
{
    "tripId":"...",
    "activityId":"..."
}
```