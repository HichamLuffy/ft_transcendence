*This project has been created as part of the 42 curriculum by aalahyan, hfhad, makkach, massrayb, ybassour*

# Waypoint

Waypoint is a travel social platform where users log real visited places, get personalized recommendations, form trip groups (Solo / Traveling Together / Trip Crew, one unified concept that differs only by member count), chat in real time, and build shared itineraries together.

The goal of this project is to create an environment where travelers with shared interests can meet, connect, and organize trips together.

## Key Features

- **Secure authentication**: access is limited to authorized users, with support for both email/password and Google OAuth.
- **Account recovery and security**: users can reset a forgotten password at any time and add an extra layer of protection with two-factor authentication (2FA).
- **Profile management**: users can update their personal information (profile image, full name, bio, etc.) at any time.
- **Trip collaboration**: any user can create a trip and invite others. Trips have role-based access and come with planning tools, including a group chat for the trip crew.
- **Trip memories**: members can upload photos and memories, which are saved in a centralized place on the trip page.
- **Social interaction**: users can send, accept, and decline friend requests, and chat in real time with friends and with the groups tied to their trips.
- **Search and discovery**: users can easily browse and search across the platform: other users, trips, places, and cities.
- **API keys**: users can create an API key to talk directly to the backend, backed by clear documentation and well-defined rate limiting.
- **Reviews**: users can leave reviews for places and cities to help others decide on their destinations.
- **Real-time notifications**: all trip members are notified instantly about major changes and updates in their trips.
- **Bucket list (saves)**: users can save places and cities to a bucket list for easy access later.
## Getting Started

### Prerequisites

- **Docker** (and Docker Compose): this project uses Docker as a containerized solution for deployment. Install it from the [official docs](https://docs.docker.com/get-docker/).

### Steps

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd <repository-folder>
   ```

2. **Set up the `.env` file**

   Create a `.env` file at the root of the repository containing the following keys:

   ```env
   FRONTEND_URL=https://example.com
   # Database
   DB_USER=your_db_user
   DB_PASS=your_db_password
   DB_NAME=your_db_name

   # Auth
   JWT_SECRET_KEY=your_random_secret_key

   # SMTP (email)
   SMTP_TLS=True
   SMTP_SSL=False
   SMTP_PORT=587
   SMTP_HOST=smtp.gmail.com
   SMTP_USER=your_email@gmail.com
   SMTP_PASSWORD=your_app_password
   EMAILS_FROM_EMAIL=your_email@gmail.com

   # Google OAuth
   GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com

   # Redis
   REDIS_HOST=redis
   REDIS_PORT=6379
   REDIS_PASSWORD=your_redis_password
   REDIS_CHANNEL=notifications
   ```

   | Key | Description |
   | --- | --- |
   | `DB_USER` | Username for the database |
   | `DB_PASS` | Password for the database user |
   | `DB_NAME` | Name of the database |
   | `JWT_SECRET_KEY` | Secret used to sign JWT tokens (use a long random string) |
   | `SMTP_TLS` / `SMTP_SSL` | Enable TLS or SSL for the mail server |
   | `SMTP_PORT` | Mail server port (587 for TLS) |
   | `SMTP_HOST` | Mail server host (e.g. `smtp.gmail.com`) |
   | `SMTP_USER` | Account used to send emails |
   | `SMTP_PASSWORD` | Password or app password for the SMTP account |
   | `EMAILS_FROM_EMAIL` | Sender address shown on outgoing emails |
   | `GOOGLE_CLIENT_ID` | OAuth client ID from Google Cloud Console |
   | `REDIS_HOST` / `REDIS_PORT` | Redis connection details (`redis` is the service name in Docker) |
   | `REDIS_PASSWORD` | Password for Redis |
   | `REDIS_CHANNEL` | Redis channel used for notifications |

   > **Note:** Never commit your `.env` file. Make sure it is listed in `.gitignore`.
   > To generate a secure JWT key, run: `openssl rand -hex 32`

3. **Build and run the containers**

   ```bash
   docker compose up --build
   ```

   Add `-d` to run in the background:

   ```bash
   docker compose up --build -d
   ```

4. **Stop the containers**

   ```bash
   docker compose down
   ```

## Team

### Ayoub Alahyne: Tech Lead

- Makes architectural decisions, including frameworks, packages, and libraries
- Set up the initial project structure so other team members could start contributing right away
- Provides help and guidance to other members when needed
- Responsible for secure authentication, user profiles, and the friend system, Landing page and legals page.

### Hicham Fhad: Product Owner

- Created the original idea and listed the features to be implemented
- Brought the initial Figma design
- Created the design system Waypoint is built on: colors, logo, border radius, and more
- Checks in with team members as the project iterates
- Responsible for the trip organization system and user insights (home and calendar)

### Younes Bassour: Project Manager

- Schedules the weekly meetings
- Bridges communication between team members
- Sets deadlines for each development phase
- Responsible for realtime service and notification system.

### Mohamed Amine Akkach: Developer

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



## Database Schema

The following diagram illustrates the database structure of the application, showing its main tables, relationships, and how data is organized and connected.

[View Interactive Database Schema](https://www.drawdb.app/share/ai87mK9LscmnkOjgAFEfa7Iq)

![Database Schema](https://github.com/user-attachments/assets/d80e67e3-edae-43e2-a9d2-f95c1e6574c1)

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


### Calendar and Insights Dashboard

**Done by:** Hicham Fhad

- A calendar that gives users one centralized view of their upcoming trips and events
- An insights dashboard with analytics about user activity, such as trips, invitations, and calendar events

# Modules

| # | Module | Type | Points | Justification | Implementation | Team member(s) |
| --- | --- | :---: | :---: | --- | --- | --- |
| 1 | Web framework (frontend and backend) | Major | 2 | Needed a modern, well-supported stack that the team could learn quickly | React frontend, FastAPI backend, Nginx reverse proxy, all containerized with Docker | Everyone |
| 2 | Real-time features with WebSockets | Major | 2 | Chat and notifications need instant updates | Separate FastAPI live service using Redis pub/sub to broadcast to connected clients | Younes Bassour |
| 3 | User interaction (chat, profiles, friends) | Major | 2 | Core of the platform: travelers meet, connect, and plan together | One-to-one and group chat, public profiles, friend requests (send, accept, decline) | Ayoub Alahyane, Mohamed Assraybil |
| 4 | Public API with API key and rate limiting | Major | 2 | Lets users access read-only data programmatically | API key generation, SlowAPI rate limiting, clear documentation | Mohamed Assraybil |
| 5 | Standard user management and authentication | Major | 2 | Only authorized users can access the platform | JWT in an HttpOnly cookie, email/password, password reset, editable profile | Ayoub Alahyane |
| 6 | Trip organization system | Major | 2 | Central feature: users plan trips together with role-based access | Trip creation, invitations, member roles, shared dashboard with activities and memories | Hicham Fhad |
| 7 | Object-Relational Mapping (ORM) | Minor | 1 | Cleaner database code with one model for tables and validation | SQLModel on PostgreSQL, Alembic for migrations | Ayoub Alahyane |
| 8 | Notification system | Minor | 1 | Members must know instantly about changes in their trips | Notifications page fed in real time through the live service | Younes Bassour |
| 9 | Two-factor authentication (2FA) | Minor | 1 | Extra layer of account security | Simple OTP (one-time password) flow added on top of the login system | Ayoub Alahyane |
| 10 | OAuth 2.0 remote authentication | Minor | 1 | Faster sign-up and login for users | Google OAuth integrated with the existing JWT session | Ayoub Alahyane |
| 11 | Advanced search | Minor | 1 | Users need to find places, cities, trips, and people easily | One search center across all resources, with filters per resource | Mohamed Amine Akkach, Hicham Fhad, Ayoub Alahyane |
| 12 | User activity analytics and insights dashboard | Minor | 1 | Gives users a clear overview of their activity and upcoming plans | Insights dashboard with analytics on trips, invitations, and calendar events | Hicham Fhad |
| 13 | Support for multiple browsers | Minor | 1 | Travelers use different browsers and devices, so the app must work for everyone | Tested and fixed compatibility across the major browsers (e.g. Chrome, Firefox, Safari, Edge) | Everyone |
| 14 | Design system | Minor | 1 | Keeps the interface consistent and speeds up UI development | Reusable components built on shared colors, logo, border radius, and styles, based on the Figma design | Everyone |

**Total points: 20**

# Individual Contributions

## Hicham Fhad: Product Owner & Developer

### Role & Responsibilities
- **Product Owner:** I decided what the app should do (plan trips together). I kept the list of tasks and chose which feature comes first.
- I checked the work of my teammates and said if a feature was done or not.
- I decided the rules of the Trips part, like who can do what (roles) and which trips are public or private.
- I built a **Discord bot** for the team. It gets the GitHub info of each member, like their last commit, and checks if they made a commit in the last 2 hours, To make tracking team progress easier without manually checking everyone's GitHub.

### Features & Modules Implemented
- **Trips:** create, see, edit and delete a trip. A trip can be public or private. The dates have rules (not in the past, not too long, no overlap with another trip of the same user).
- **Roles and permissions:** creator, organizer and member. Each role can do different things. This is the **Organization system** module.
- **Invitations and join requests:** invite a friend, ask to join a public trip, accept or decline, cancel, leave, remove a member, change a role.
- **Shared itinerary:** activities for each day with a category and an optional place. Two activities must be at least 1 hour apart. Members can mark an activity as done and see the progress.
- **Trip memories:** upload photos by click or drag and drop. We check the file type and size, and the number of photos per trip. Users can see and delete photos. This is the **file upload** feature.
- **Discovery:** search public trips with filters, sorting and pages. Also: trips to the same destination, friends who are traveling now, and a shared bucket list for the trip.
- **Home page and calendar:** current trip, next trip, invitations and requests, and a calendar with all trips and activities.
- **Plan a similar trip:** copy a public trip, with its activities, into a new trip.
- **Trip notifications:** members get a notification when something happens in their trip.
- **Validation and safety:** all inputs are checked in the frontend and in the backend. Many users can act at the same time without breaking the data.

### Challenges & Solutions
- **Many users at the same time:** two people could accept the same invitation, or add activities at the same time, and break the rules. We fixed it with database locks, updates that check the status first, and database rules (one creator per trip, no duplicate members).
- **Overlapping dates:** a user cannot be in two trips at the same time. This is also true when someone changes the dates later. We wrote one check and used it everywhere it is needed (create a trip, accept an invitation, approve a request, change dates).
- **Database changes during development:** at the beginning, the tables changed often, and migrations were a challenge for the team. A bad migration could break a teammate's database. We learned to make one migration file for each change, to check it before sharing it, and to tell the team when the schema changed.


## Ayoub Alahyane: Tech Lead

### Role & Responsibilities
- Made architectural decisions, including the choice of frameworks, packages, and libraries.
- Set up the initial backend and frontend project structure so the rest of the team could start contributing right away.
- Provided help, guidance, and code-review support to teammates whenever needed.

### Features & Modules Implemented
- **Project foundation:** Initialized the FastAPI server with global exception handlers and proposed a **modular monolith architecture** for the team to follow, keeping each feature isolated while sharing a single deployable codebase.
- **Secure authentication:** Registration, login, and session/token handling.
- **User profiles:** Profile creation, viewing, and editing.
- **Friend system:** Sending, accepting, and removing friend requests, plus friend lists.
- **Landing page:** Designed and built the public-facing entry point of the app.
- **Legal pages:** Wrote and integrated the Privacy Policy and Terms of Service.

> I took on the landing page and legal pages so teammates could focus on the core features, since I had some extra time available.

### Challenges & Solutions
- **Database migrations:** Because the schema changed frequently during development, each migration had to be handled carefully to avoid breaking teammates' local databases or losing data. This cost some time. We addressed it by versioning every change through migration files, communicating schema changes to the team before merging, and resetting local databases when needed.


## Mohamed Amine Akkach: Developer

### Role & Responsibilities

- Worked on the development of the platform, focusing mainly on places and cities, search and discovery, and user interactions with destinations.
- Helped make it easier for users to discover new places, find useful information, and save destinations they want to visit.

### Features & Modules Implemented

- Advanced search: Built a centralized search system that allows users to search across different resources, including users, trips, places, and cities. Added filters to help users find exactly what they are looking for.
- Bucket list: Developed the bucket list feature, allowing users to save places and cities they are interested in visiting. Saved items are stored in the database and remain available across sessions.
- Reviews: Implemented the review system for places and cities, allowing users to share their opinions and experiences. Reviews help other travelers discover destinations and make better decisions when planning their trips.
- Places and cities: Worked with the platform's dataset of cities and places, making destination information accessible through dedicated profile pages.

### Challenges & Solutions

- Search across different resources: Each resource (places, cities) has a different structure and search requirements. I worked on bringing them together into one search system while keeping the results organized and relevant.
- Managing saved items: The bucket list needed to support both places and cities while preventing duplicate entries. I handled the database relationships and validation to keep saved items consistent.
- Review management: Reviews needed to be linked to the correct places and cities while keeping the data consistent. I implemented the necessary relationships and validation to make sure users could manage their reviews properly.


## Mohamed Assraybil: Developer

### Role & Responsibilities
- Built the chat system, from the backend to the user interface.
- Built the public API System that users can access with their own API key.
- Connected my backend service to the live (real-time) service, so new messages reach users instantly.
- Wrote tests with **pytest** for different features.

### Features & Modules Implemented
- **Chat:** create, read, update and delete messages and conversations. Supports one-to-one chats with friends and group chats with trip members, plus a mini search to find conversations.
- **Real-time messages:** when a message is saved, my backend sends it to the live service, which delivers it to all members of the conversation through WebSockets.
- **Public API:** users can generate an API key and use it to access our backend without logging in. It supports reading, updating and deleting data, with rate-limiting policies (SlowAPI) and clear documentation.

### Challenges & Solutions
- **Duplicated messages:** when a user reloaded the page, the same message could come from both the API and the WebSocket, so it was shown twice. We fixed it by checking each message's ID and ignoring a message that is already displayed.
- **Sending to the live service from the frontend:** at first, the frontend sent messages directly to the live service, which was hard to keep secure and in sync with the database. We moved this to the backend: the message is saved first, then the backend sends it to the live service.
- **Database relations:** designing the relation between conversations, conversation members and messages was tricky, especially for group chats. I made a conversation table, a members table linking users to conversations, and a messages table linked to both.
- **Learning new technologies:** React, FastAPI and PostgreSQL were new to me. I learned them by reading the documentation, building small features first, and asking teammates for help when needed.
 
## Younes Bassour: Project Manager

The Project Manager is responsible for planning, coordinating, and overseeing the development of the real-time communication system, ensuring that all tasks are completed within the scheduled timeline.

### Main Responsibilities

#### 1. Project Planning & Time Management

- Define the project timeline and development milestones.
- Break down the project into tasks and assign responsibilities to team members.
- Monitor task progress and ensure deadlines are respected.
- Coordinate communication between team members.
- Identify potential delays and resolve development blockers.

#### 2. Real-Time Server Development

- Design and develop the Real-Time Server.
- Implement WebSocket connections and manage connected users.
- Handle real-time communication between users.
- Integrate Redis Pub/Sub for communication between the Backend Server and Real-Time Server.
- Ensure reliable event delivery and connection management.

#### 3. Backend Notifications

- Implement notification-related backend logic.
- Integrate the notification system with existing backend services.
- Handle notification events, validation, and authorization.
- Publish real-time events through Redis.
- Ensure notifications are triggered by the appropriate backend operations.

#### 4. Frontend Notifications

- Integrate the frontend with the Real-Time Server through WebSockets.
- Implement real-time notification handling and display.
- Handle incoming chat messages and notification events.
- Manage WebSocket connection states and reconnection.
- Update the user interface when new messages or notifications arrive.

#### 5. Integration & Testing

- Ensure proper communication between the Frontend, Backend, Redis, and Real-Time Server.
- Test real-time messaging and notification workflows.
- Verify authentication and authorization for real-time events.
- Identify and resolve integration issues.
- Ensure the system works correctly across all connected services.

### Expected Deliverables

- [ ] Project development timeline and task schedule.
- [ ] Functional Real-Time Server.
- [ ] Redis Pub/Sub integration.
- [ ] Backend notification system.
- [ ] Frontend real-time notification integration.
- [ ] Working WebSocket communication.
- [ ] Tested and documented real-time communication architecture.

### Main Objective

Deliver a fully integrated real-time communication and notification system while managing the development schedule, coordinating the team, and ensuring the quality and reliability of the implementation.


## Resources

### Backend
- [FastAPI](https://fastapi.tiangolo.com/): Python web framework
- [SQLModel](https://sqlmodel.tiangolo.com/): SQL databases with Python models
- [SQLAlchemy](https://sqlalchemy.org/): Python SQL toolkit and ORM
- [Alembic](https://alembic.sqlalchemy.org/en/latest/): Database migrations
- [Pydantic](https://pydantic.dev/): Data validation

### Frontend
- [React](https://react.dev/): UI library
- [Tailwind CSS](https://tailwindcss.com/): Utility-first CSS
- [FullCalendar](https://fullcalendar.io/): Calendar component

### Database & Cache
- [PostgreSQL](https://www.postgresql.org/): Relational database
- [Redis](https://redis.io/docs): In-memory data store

### Infrastructure
- [Docker](https://www.docker.com/): Containerization
- [Nginx](https://nginx.org/): Web server and reverse proxy

### General Learning
- [MDN Web Docs](https://developer.mozilla.org/en-US/): Web technology reference
- [W3Schools](https://www.w3schools.com/): Web development tutorials
- [roadmap.sh](https://roadmap.sh/): Developer learning roadmaps
