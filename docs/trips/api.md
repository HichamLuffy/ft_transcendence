# Trips Module API

## Overview

This document defines the public REST API exposed by the Trips module.

The module is responsible for:

- Creating and managing trips.
- Managing trip members.
- Handling invitations.
- Managing trip activities.

All endpoints require an authenticated user unless stated otherwise.

---

# Trips

## Create Trip

POST /trips

Creates a new trip.

### Request

```json
{
  "name": "Summer in Spain",
  "destination_place_id": "place_uuid",
  "start_date": "2026-07-15",
  "end_date": "2026-07-22",
  "theme_description": "Road trip along the coast"
}
```

### Transaction

- Validate request.
- Create Conversation through the Messaging module.
- Create Trip.
- Add creator to Trip Members.
- Commit transaction.
- Notify Live Service.

### Response

201 Created

Returns the created trip.

---

## Get My Trips

GET /trips

Returns all trips where the authenticated user is a member.

Optional query parameters:

- page
- limit
- search

---

## Get Trip

GET /trips/{tripId}

Returns detailed information about a single trip.

Includes:

- Trip information
- Members
- Destination
- Activities

---

## Update Trip

PATCH /trips/{tripId}

Updates editable trip information.

### Request

```json
{
  "name": "Summer in Portugal",
  "theme_description": "Relaxing beaches",
  "version": 3
}
```

### Notes

Optimistic concurrency is used.

The client must send the latest version.

If another user updates the trip first, the request fails.

### Possible Responses

200 OK

409 Conflict

---

## Delete Trip

DELETE /trips/{tripId}

Deletes the trip.

Only the creator may delete a trip.

---

# Invitations

## Send Invitation

POST /trips/{tripId}/invitations

### Request

```json
{
  "invitee_id": "user_uuid"
}
```

Creates a pending invitation.

Does not create a trip member.

---

## Get My Invitations

GET /users/me/trip-invitations

Returns all pending invitations for the authenticated user.

---

## Accept Invitation

POST /trip-invitations/{invitationId}/accept

### Transaction

- Validate invitation.
- Create Trip Member.
- Update invitation status.
- Commit transaction.
- Notify Live Service.

---

## Decline Invitation

POST /trip-invitations/{invitationId}/decline

Updates invitation status to declined.

No member is created.

---

# Members

## Get Members

GET /trips/{tripId}/members

Returns every member of the trip.

---

## Update Member Role

PATCH /trips/{tripId}/members/{userId}

Example

```json
{
    "role":"organizer"
}
```

Allowed roles

- creator
- organizer
- member

---

## Remove Member

DELETE /trips/{tripId}/members/{userId}

Removes a member from the trip.

The creator cannot be removed.

---

# Activities

## Get Activities

GET /trips/{tripId}/activities

Returns all activities ordered by:

- Day
- Time

---

## Create Activity

POST /trips/{tripId}/activities

### Request

```json
{
    "title":"Visit Eiffel Tower",
    "place_id":"place_uuid",
    "day_number":1,
    "time":"09:00"
}
```

Activities may reference a Place or simply contain custom text.

---

## Update Activity

PATCH /activities/{activityId}

Updates:

- title
- time
- place
- day

---

## Delete Activity

DELETE /activities/{activityId}

Removes an activity from the itinerary.