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

- Seeded the database with our own dataset of cities and places
- Built an advanced search system for cities and places
- Built the city and place profile pages, with insights such as reviews, images, and other useful data to help travelers understand a place's vibe
- Built the bucket list system for saving items to browse later

### Mohamed Assraybil: Developer

- Responsible for the chat system: one-to-one and group chats, with a mini search feature
- Integrated real-time WebSockets for a better real-time chatting experience
- Created the public API system and implemented rate-limiting policies

## Project Management

Each team member takes responsibility for building a feature or group of features and starts working on it right away. Sometimes one member's code depends on another's feature, so keeping live communication is key to getting things done.

We organize meetings, typically once a week. In these meetings, we present the work we've completed, review each other's code, and decide how to solve open issues.

### Tools

For smooth communication and coordination, we use different tools:

- **GitHub**: version control and pull requests.
- **Discord**: a server with several channels (`#general`, `#issues`, `#progress`, `#announcements`), plus bot and app integrations that constantly monitor the repository and list pull requests and the latest commits.
- **WhatsApp**: a group chat for fast, informal conversations.
- **Trello and Miro**: task management and progress tracking.
- **Figma**: UI design reference.

## Technical Stack

### Backend: FastAPI

Waypoint's backend is built with **FastAPI**, a modern, high-performance Python web framework for building APIs.

#### Why we chose it

- **Easy to learn**: FastAPI has a gentle learning curve, with clean syntax and excellent documentation, so every team member could become productive quickly.
- **Python ecosystem**: we wanted to explore the Python ecosystem, and Python is in strong demand in the job market.
- **Automatic API documentation**: interactive docs (Swagger UI and ReDoc) are generated from the code, which fits well with our public API and API key system.
- **Data validation**: built on Pydantic, FastAPI validates requests and responses using standard Python type hints, which reduces bugs.
- **Async support**: native `async`/`await` support makes it a good fit for real-time features such as WebSocket chat and notifications.
- **Great performance**: it is among the fastest Python frameworks, comparable to Node.js and Go in many benchmarks.
- **Dependency injection**: its built-in system keeps authentication, database sessions, and role-based access checks clean and reusable.

### Frontend: React

Waypoint's frontend is built with **React**, a popular JavaScript library for building user interfaces.

#### Why we chose it

- **Industry standard**: React is one of the most widely used frontend technologies, trusted by companies of all sizes.
- **Great learning resources**: it has extensive documentation, tutorials, and community support, which helped us learn and solve problems quickly.
- **Easy to learn**: its component-based approach is intuitive, so team members could become productive fast.
- **High market demand**: React skills are in strong demand and frequently required in job listings.
- **Reusable components**: the UI can be split into small, reusable pieces, which fits well with a design system of shared colors, radius, and styles.
- **Large ecosystem**: a wide range of libraries for routing, state management, forms, and data fetching.

### Database: PostgreSQL

Waypoint uses **PostgreSQL** as its primary database. It runs locally as a Docker container, with a persistent volume so data is kept between restarts.

#### Why we chose it

- **High performance**: it handles complex queries, indexing, and large datasets efficiently.
- **Industry standard**: it is one of the most widely used and trusted relational databases, with strong community and tooling support.
- **Reliability**: full ACID compliance keeps data consistent, which matters for users, trips, and memberships.
- **Relational model**: it fits our data well, such as users, trips, friendships, reviews, and saved places that reference each other.

### ORM: SQLModel

**SQLModel** is a library that combines SQLAlchemy and Pydantic. It is the ORM created by the author of FastAPI and the natural fit for it. It lets us define each model once and use it both as a database table and as a data validation schema, so we write less code and avoid duplication.

#### Why we chose it

- **Single model definition**: one class serves as the database table and the request/response schema, which removes duplicated code.
- **Built for FastAPI**: it integrates smoothly with FastAPI's type hints, validation, and automatic docs.
- **Powered by SQLAlchemy**: we get a mature, battle-tested ORM underneath, and can drop down to raw SQLAlchemy when needed.
- **Type safety**: Python type hints give better editor autocompletion and catch errors early.
- **Easy to learn**: the syntax is simple and close to plain Python classes.
- **Migration support**: it works with Alembic for managing database schema changes.

### Real-time: Redis

We use **Redis**, an in-memory data store, to power real-time communication, such as chat and notifications, through its pub/sub messaging.

#### Why we chose it

- **Pub/Sub messaging**: it lets multiple backend instances broadcast messages (chat, notifications) to connected WebSocket clients.
- **Very fast**: data lives in memory, so latency is extremely low, which is ideal for real-time features.
- **Simple to use**: it has a small, easy-to-learn API.
- **Versatile**: besides messaging, it can handle caching and rate limiting, which suits our public API.
- **Easy to run with Docker**: it runs as a lightweight container next to the rest of the stack.

### Calendar: FullCalendar

**FullCalendar** is a popular JavaScript library, with an official React integration, for rendering interactive calendars. It supports month, week, day, and list views, event display, drag-and-drop, and event clicking and customization.

#### Why we chose it

- **Centralized view of plans**: we want one place where users can see all their plans, including upcoming trips and events.
- **Ready-made views**: month, week, day, and list layouts save us from building a calendar from scratch.
- **React support**: it integrates cleanly with our React frontend.
- **Customizable**: events can be styled to match the Waypoint design system.
- **Interactive**: click and drag interactions make it easy to view and manage trip dates.

### Migrations: Alembic

**Alembic** is a database migration tool for Python that works seamlessly with SQLAlchemy (and therefore SQLModel). We use it to keep track of database versions and apply schema changes in a controlled way.

#### Why we chose it

- **Version-controlled schema**: every database change is stored as a migration file in the repository, so the history of the schema is tracked like code.
- **Works with SQLModel**: it is the standard migration tool for SQLAlchemy-based projects.
- **Auto-generation**: it can detect model changes and generate migration scripts automatically.
- **Reversible changes**: migrations can be upgraded or rolled back when something goes wrong.
- **Team consistency**: everyone applies the same migrations, so all developers and environments share the same database structure.

### Rate Limiting: SlowAPI

For the public API, we use **SlowAPI** to limit the number of requests a single API key can make within a given time window.

#### Why we chose it

- **Built for FastAPI**: it integrates easily as a decorator or middleware.
- **Per-key limits**: limits can be applied per API key, so one user can't overload the service.
- **Flexible policies**: different rates (for example per minute or per hour) can be set per endpoint.
- **Redis support**: it can store counters in Redis, which we already use.
- **Simple to configure**: it requires very little code to set up.

### Reverse Proxy: Nginx

We use **Nginx** as a reverse proxy server. It handles HTTPS connections and routes each request to the right service depending on the requested URL.

#### Why we chose it

- **HTTPS termination**: it manages SSL/TLS certificates, so the application services don't have to.
- **Request routing**: it maps URLs to the right resource, for example frontend pages, API endpoints, and WebSocket connections.
- **High performance**: it is lightweight and handles many concurrent connections efficiently.
- **Industry standard**: it is widely used and well documented.
- **Security layer**: it hides internal services from direct public access.
- **Docker-friendly**: it runs easily as a container alongside the rest of the stack.

### Containerization: Docker

The entire application is containerized using **Docker**. Each service (backend, frontend, database, Redis, and Nginx) runs in its own container, and Docker Compose ties them together so the whole stack can be started with a single command.

#### Why we chose it

- **Consistent environments**: the app runs the same way on every developer's machine and in deployment, which removes "it works on my machine" problems.
- **Easy onboarding**: new team members can run the full project with one command instead of installing each dependency manually.
- **Isolated services**: each component runs separately, so changes or failures in one don't affect the others.
- **Data persistence**: volumes keep database data safe between container restarts.
- **Simple deployment**: the same images used in development can be used in production.
- **Industry standard**: Docker is widely used and well documented, and it is a valuable skill for our future careers.

###  

# Database Schema

# For Hicham to add it

## Features

### User Management and Secure Browsing

**Done by:** Ayoub Alahyane

- JWT-based authentication stored in an HttpOnly cookie for better protection
- Email/password login, with Google OAuth also supported
- Password reset in case of a forgotten password
- Simple two-factor authentication (2FA) for extra security
- A clean API for the client side, so other team members can easily track the currently logged-in user

### Friends and Profile System

**Done by:** Ayoub Alahyane

- Users can send friend requests, and the recipient can accept or decline them
- Friendships are central to future interactions such as chatting and trip invitations
- Profiles are public: any user can view another user's basic info (name, bio, country, image, etc.), along with their trips and visited places

### Live Service

**Done by:** Younes Bassour

- A separate FastAPI application responsible for WebSockets and seamless real-time communication
- Used by other team members' features so users receive real-time updates such as notifications and messages

### Chat

**Done by:** Mohamed Assraybil

- A responsive, user-friendly messaging interface
- Friends and trip members can chat in real time through the live service

### Trip Organization

**Done by:** Hicham Fhad

- A centralized dashboard and organization system for the trip crew
- Users can create a trip to a destination and invite others
- Members can view the trip's activities and memories

### Notifications

**Done by:** Younes Bassour

- A dedicated place where users can view all notifications in real time
- Covers events in joined trips and interactions with other users, such as friend requests

### Places and Cities

**Done by:** Mohamed Amine Akkach

- A seeded dataset of cities and places, available from the first launch
- Each place and city has a profile with details such as ratings, reviews, trip counts, and images when available

### Public API

**Done by:** Mohamed Assraybil

- Users can generate an API key to interact with our backend without being logged in to the platform
- Mainly read-only data access
- Predefined rate-limiting policies and clear documentation

### Advanced Search

**Done by:** Mohamed Amine Akkach, Hicham Fhad, and Ayoub Alahyane

- Every resource (places, cities, trips, and users) is searchable
- All resources are combined in one search center, with filters available for each resource type

### Bucket List

**Done by:** Mohamed Amine Akkach

- Users can save places and cities to browse later
- Saved items persist between logins and are available in one centralized place


### Calendar System & Isnight dashboard






