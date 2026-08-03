# Database Design

## Design Principles

- Every table represents a single responsibility.
- Invitations are stored separately from members.
- Conversation ownership belongs to the Messaging module.
- Trips reference conversations rather than conversations referencing trips.
- Business state is normalized to reduce duplication.

## Tables

### trips

Represents a travel plan.

| Column | Description |
|---------|-------------|
| id | Primary key |
| name | Trip name |
| destination_place_id | Destination place |
| start_date | Start date |
| end_date | End date |
| theme_description | Optional description |
| conversation_id | Group conversation |
| version
| created_by | Trip creator |
| created_at | Creation timestamp |

### version

Used for optimistic concurrency.

When updating a trip the client sends the version it previously read.

If another user modified the trip first, the update is rejected and the client refreshes.

This prevents lost updates during concurrent editing.

---

### tripMembers

Stores trip participants.

Composite Primary Key:

(trip_id, user_id)

Roles:

- creator
- organizer
- member

---

### tripInvitations

Stores pending invitations.

Status:

- pending
- accepted
- declined

---

### tripActivities

Stores activities planned during the trip.

Activities are collaborative and may optionally reference a Place.

Examples:

- Visit Eiffel Tower
- Dinner
- Hiking

---

