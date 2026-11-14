## Database Schema

The database is organized into four domains. Each diagram repeats the tables it references from other domains (for example `users` or `city`) as small stubs, so every diagram can be read on its own.

**Legend**

| Symbol | Meaning |
|---|---|
| `PK` | Primary key |
| `FK` | Foreign key (the column and the table it points to are written next to it) |
| `UK` | Unique |
| `\|\|` | Exactly one |
| `o\|` | Zero or one |
| `\|{` | One or many |
| `o{` | Zero or many |
| Dotted line (`..`) | Logical link with no real foreign key in the database |

**Conventions**

- Most primary keys are 7-character generated string IDs. `friendships`, `user_otps`, and `password_resets` use auto-increment integers.
- All timestamps are stored in UTC.
- Each relationship line is labeled with the FK column that creates it.

---

### 1. Accounts & Security

```mermaid
erDiagram
    users ||--o{ password_resets : "user_id"
    users ||--o| user_otps : "user_id"
    users ||--o| settings : "user_id"
    users ||--o| public_api : "user_id"
    users ||--o{ notifications : "user_id"

    users {
        string id PK "7 chars, generated"
        string email UK
        string password_hash "nullable (Google login)"
        string google_id UK "nullable"
        datetime created_at
        datetime updated_at
    }
    settings {
        string user_id PK, FK "users.id"
        boolean active_account
        boolean active_otp
        boolean email_verified
    }
    user_otps {
        int id PK
        string user_id FK, UK "users.id"
        string otp
        datetime expires_at
        datetime used_at "nullable"
        datetime created_at
    }
    password_resets {
        int id PK
        string user_id FK "users.id"
        string token_hash UK
        datetime expires_at
        datetime used_at "nullable"
        datetime created_at
    }
    public_api {
        string user_id PK, FK "users.id, ON DELETE CASCADE"
        string hash_key UK
        datetime created_at
        datetime last_used_at "nullable"
    }
    notifications {
        string id PK
        string user_id FK "users.id"
        string title
        string body
        enum type_enum "FRIEND, LIKE, TRIP, TRIP_INVITATIONS, SYSTEM"
        string reference_id "nullable, no FK"
        boolean is_read
        boolean is_seen
        datetime created_at
        datetime updated_at "nullable"
    }
```

---

### 2. Friends & Messaging

```mermaid
erDiagram
    users ||--o{ friendships : "requester_id"
    users ||--o{ friendships : "addresse_id"
    users ||--o{ conversation_members : "user_id"
    users ||--o{ messages : "sender_id"
    conversations ||--o{ conversation_members : "conversation_id"
    conversations ||--o{ messages : "conversation_id"
    messages |o--o{ conversation_members : "last_message"
    conversations |o..o| friendships : "conversation_id (no FK)"

    users {
        string id PK
    }
    friendships {
        int id PK
        string requester_id FK "users.id"
        string addresse_id FK "users.id"
        enum status "pending, accepted"
        string conversation_id "nullable, no FK"
        datetime created_at
        datetime updated_at
    }
    conversations {
        string id PK
        string name "nullable"
        enum type "pair, group"
        datetime created_at
        datetime updated_at
    }
    conversation_members {
        string id PK
        string conversation_id FK "conversations.id"
        string user_id FK "users.id"
        string last_message FK "messages.id, nullable"
        datetime joined_at
        datetime last_read_at "nullable"
    }
    messages {
        string id PK
        string conversation_id FK "conversations.id"
        string sender_id FK "users.id"
        string content "max 1024"
        datetime created_at
    }
```

---

### 3. Trips

```mermaid
erDiagram
    users ||--o{ trips : "created_by"
    city ||--o{ trips : "destination_city_id"
    conversations |o..o| trips : "conversation_id (no FK)"

    trips ||--|{ trip_members : "trip_id"
    users ||--o{ trip_members : "user_id"

    trips ||--o{ trip_invitations : "trip_id"
    users ||--o{ trip_invitations : "inviter_id"
    users ||--o{ trip_invitations : "invitee_id"

    trips ||--o{ trip_join_requests : "trip_id"
    users ||--o{ trip_join_requests : "requester_id"
    users |o--o{ trip_join_requests : "responded_by_id"

    trips ||--o{ trip_activities : "trip_id"
    users ||--o{ trip_activities : "suggested_by_id"
    places |o--o{ trip_activities : "place_id"

    trips ||--o{ trip_images : "trip_id"
    users ||--o{ trip_images : "uploaded_by"

    users {
        string id PK
    }
    city {
        string id PK
    }
    places {
        string id PK
    }
    conversations {
        string id PK
    }

    trips {
        string id PK
        string created_by FK "users.id"
        string destination_city_id FK "city.id"
        string conversation_id "nullable, no FK"
        string name "2-64 chars"
        date start_date
        date end_date
        string theme_description "nullable"
        boolean is_public
        datetime rating_notified_at "nullable"
        datetime created_at
    }
    trip_members {
        string trip_id PK, FK "trips.id"
        string user_id PK, FK "users.id"
        enum role "creator, organizer, member"
        datetime joined_at
    }
    trip_invitations {
        string id PK
        string trip_id FK "trips.id"
        string inviter_id FK "users.id"
        string invitee_id FK "users.id"
        string message "nullable"
        enum status "pending, accepted, declined"
        datetime created_at
        datetime responded_at "nullable"
    }
    trip_join_requests {
        string id PK
        string trip_id FK "trips.id"
        string requester_id FK "users.id"
        string responded_by_id FK "users.id, nullable"
        string message "nullable, max 500"
        enum status "pending, accepted, declined"
        datetime created_at
        datetime responded_at "nullable"
    }
    trip_activities {
        string id PK
        string trip_id FK "trips.id"
        string suggested_by_id FK "users.id"
        string place_id FK "places.id, nullable"
        string place_name "nullable"
        int day_number
        time time
        string title
        string description "nullable"
        string category "food, sightseeing, transport, lodging, entertainment, outdoor, shopping, nightlife, other"
        json tags
        boolean is_done
        datetime created_at
    }
    trip_images {
        string id PK
        string trip_id FK "trips.id"
        string uploaded_by FK "users.id"
        string storage_key
        string description "nullable, max 300"
        datetime created_at
    }
```

---

### 4. Places, Cities & Reviews

```mermaid
erDiagram
    city ||--o{ places : "city_id"

    users ||--o{ reviews : "user_id"
    places |o--o{ reviews : "place_id"
    city |o--o{ reviews : "city_id"

    users ||--o{ bucketlist_places : "user_id"
    places ||--o{ bucketlist_places : "place_id"
    users ||--o{ bucketlist_cities : "user_id"
    city ||--o{ bucketlist_cities : "city_id"

    users {
        string id PK
    }
    city {
        string id PK
        string name
        string country
        string category
        float latitude
        float longitude
        float avg_rating
        int review_count
        json images
        json tags
    }
    places {
        string id PK
        string city_id FK "city.id"
        string name "3-72 chars"
        string country
        string city "name text, not FK"
        float latitude
        float longitude
        float avg_rating
        int review_count
        string top_category
        json category_scores
        json images
        json tags
        datetime created_at
    }
    reviews {
        string id PK
        string user_id FK "users.id"
        string place_id FK "places.id, nullable"
        string city_id FK "city.id, nullable"
        int rating "1 to 5"
        string comment "nullable"
        datetime created_at
    }
    bucketlist_places {
        string user_id PK, FK "users.id"
        string place_id PK, FK "places.id"
        datetime created_at
    }
    bucketlist_cities {
        string user_id PK, FK "users.id"
        string city_id PK, FK "city.id"
        datetime created_at
    }
```

---

### Constraints not shown in the diagrams

| Table | Constraint |
|---|---|
| `friendships` | `UNIQUE(requester_id, addresse_id)` and `CHECK(requester_id != addresse_id)` (no self-friendship) |
| `trip_members` | Partial unique index `uq_one_creator_per_trip`: only one member with `role = 'creator'` per trip |
| `reviews` | `UNIQUE(user_id, place_id)`, `UNIQUE(user_id, city_id)`, and `CHECK((place_id IS NULL) <> (city_id IS NULL))` (a review targets either a place or a city, never both) |
| `user_otps` | `user_id` is unique (one OTP row per user) |
| `settings` | `user_id` is both the primary key and a foreign key (strict 1:1 with `users`) |
| `public_api` | `user_id` is both the primary key and a foreign key, with `ON DELETE CASCADE` |
| `bucketlist_places`, `bucketlist_cities` | Composite primary keys, with `ON DELETE CASCADE` on both foreign keys |

### Enum values

| Enum | Used in | Values |
|---|---|---|
| `NotificationType` | `notifications.type_enum` | `FRIEND`, `LIKE`, `TRIP`, `TRIP_INVITATIONS`, `SYSTEM` |
| `FriendshipStatus` | `friendships.status` | `pending`, `accepted` |
| `ConversationType` | `conversations.type` | `pair`, `group` |
| `TripRole` | `trip_members.role` | `creator`, `organizer`, `member` |
| `InvitationStatus` | `trip_invitations.status` | `pending`, `accepted`, `declined` |
| `JoinRequestStatus` | `trip_join_requests.status` | `pending`, `accepted`, `declined` |
| `ActivityCategory` | `trip_activities.category` | `food`, `sightseeing`, `transport`, `lodging`, `entertainment`, `outdoor`, `shopping`, `nightlife`, `other` |