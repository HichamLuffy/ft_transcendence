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
