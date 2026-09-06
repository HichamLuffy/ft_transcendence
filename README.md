# Waypoint

Waypoint is a travel social platform where users log real visited places, get
personalized recommendations, form trip groups (Solo / Traveling Together /
Trip Crew — one unified concept, differing only by member count), chat in
real time, and build shared itineraries together.

Built as our `ft_transcendence` final project at 1337/42 Khouribga.

---



## 1. Team

| Name | Role | Owns |
|---|---|---|
| prismo | Person 4 | ChatSystem |
| akkach | | |
| younes | | |
| ayoub | | Auth, Profile and friends system |
| Luffy | Person 3 | Organization & Trips 

*(Fill in names/roles before submission — the subject requires this section to be complete and accurate, with real commits from every listed member.)*

---

# Team Module Distribution

## Person 1
* Authentication (Major – 2 points)
* GDPR (Minor – 1 point) // it holds some complexity , we leave it for later 
### Notes
GDPR naturally belongs with the authentication and user profile system, making it a logical addition without introducing unnecessary cross-team dependencies.

---

## Person 2

* Public API (Major – 2 points) // we don't have clear vision yet
* Advanced Search (Minor – 1 point)
* Sentiment Analysis (Minor – 1 point) // phase 2
* Image Tagging (Minor – 1 point) // phase 2

### Notes

These minor features are all closely related to reviews and photo submissions. Most of the work involves connecting the API to the Analytics service rather than implementing completely separate systems, which keeps the workload cohesive.

---

## Person 3

* Organization & Trips (Major – 2 points) : Crud trips, permessions

### Additional Team Responsibility

* Own and maintain the Alembic database migration workflow for the entire project.

### Notes

Although this person owns only one major module, the Trips module contains hidden complexity, especially around preventing race conditions during trip management. Managing the project's database migrations further balances the workload.

---

## Person 4

* Social & Messaging (Major – 2 points)

### Additional Team Responsibility

* Own the final Docker Compose orchestration.
* Set up and maintain the CI pipeline for all four services.

### Notes

Real-time messaging requires extensive integration testing. Taking responsibility for deployment and continuous integration adds significant project-wide work that balances the module count.

---

## Person 5

* Live Service / WebSockets (Major – 2 points)
* Recommendation System (Major – 2 points) // for later phases

### Notes

This member is responsible for two major modules. The Live Service introduces a different programming language and real-time communication, while the Recommendation System requires designing and implementing a recommendation algorithm. Together, these represent two distinct, technically demanding areas that balance well with the additional project-wide responsibilities assigned to other team members.


## 2. Tech Stack

| Layer | Choice |
|---|---|
| Frontend | React |
| Main App (backend) | FastAPI (Python) — modular monolith |
| Live Service | Go, WebSocket |
| Analytics / Recommendation Service | FastAPI (Python) |
| Database | PostgreSQL (shared by Main App), Redis (presence, pub/sub) |
| Deployment | Docker Compose, single-command bring-up |

**Why FastAPI for both Main App and Analytics:** keeping two of our three
backend services on the same language/framework reduces the total surface
area a 5-person team has to maintain and secure, which matters given we don't
have a dedicated security specialist. Auto-generated OpenAPI docs also feed
directly into the Public API module's documentation requirement.

**Why a modular monolith + one real microservice split, not full microservices:**
Main App owns everything transactional (auth, places, trips, social,
messages). Live Service is a pure stateless real-time delivery pipe with zero
persistent data. Analytics owns its own tables and all AI/ML-flavored work.
Main App is the only service that ever initiates cross-service calls — Live
and Analytics never call each other or call back — which keeps the system
easy to reason about and avoids circular dependencies.

Full schema and endpoint contracts: see `architecture.md` and
`module-service-spec.md`.

---

## 3. Database Schema (Summary)

Core tables: `users`, `user_travel_tags`, `places` (self-referencing
`parent_id` for city → specific-spot relationships), `place_tags`, `reviews`,
`likes`, `visited_places`, `bucket_list`, `follows`, `notifications`, `trips`,
`trip_members`, `trip_theme_tags`, `trip_activities`,
`trip_activity_confirmations`, `conversations`, `conversation_members`,
`messages`.

Analytics Service owns separately: `user_place_interactions`,
`user_tag_affinity`.

Full DDL and ERD: see `architecture.md`.

---

## 4. Module List & Justification

We're targeting **125% (19 points)**, planning for **21–23** as a buffer.
Language/i18n modules are intentionally excluded from this pass — can be
added later if we have slack near the deadline.

### Majors (2 pts each)

| Module | Category | Justification |
|---|---|---|
| Framework for both frontend and backend | Web | React frontend, FastAPI backend |
| Real-time features (WebSockets) | Web | Live Service: chat delivery, presence, live itinerary sync, live notifications, all via one generic `/broadcast` endpoint |
| User interaction (chat + profile + friends) | Web | DM + trip-group chat, full profile pages, follow-based friends with mutual-friend computation |
| Public API (key + rate limit + docs + 5 endpoints) | Web | `/public/v1/*`, separate module, `x-api-key` guard, OpenAPI docs auto-generated |
| Standard user management & auth | User Management | Profile edit, avatar upload/default, friends + online status, profile page |
| Organization system | User Management | **Trips/Trip Crew is this module.** Create/edit/delete trip, add/remove members, role-gated actions within it |
| Recommendation system (ML) | AI | Adaptive content-based scoring: declared tags + `user_tag_affinity` learned via exponential-moving-average updates from real behavior — genuinely improves over time, not a one-time filter |
| Backend as microservices | Devops | Main App / Live Service / Analytics Service, single-responsibility, one-directional REST calls |

**Subtotal: 16 pts**

### Minors (1 pt each)

| Module | Category | Justification |
|---|---|---|
| ORM | Web | SQLAlchemy (Main App), used for all relational tables |
| Sentiment analysis  (not darori)| AI | Run on review text via Analytics Service, pretrained model |
| Image recognition/tagging (not darori) | AI | Run on uploaded review/place photos via Analytics Service |
| Advanced search (filters/sort/pagination) | Web | Place filtering by tag/country/category — needed for Discover anyway |


**Subtotal: 5 pts**

### Total: 21 pts (2 pts of buffer over the 19 target)

### Explicitly cut, and why it's safe
- **Advanced Analytics Dashboard (Major)** — cut. Not needed once the above
  covers 21 pts; would have been nice-to-have polish, not a gap-filler.
- **Advanced Permissions (Major)** — cut. Platform-wide roles aren't needed;
  Trip-level roles (creator/co-organizer/member) satisfy what we actually use,
  and are already inside the Organization system module above.
- **Cybersecurity (WAF/ModSecurity + Vault, Major)** — cut. Heavy module, no
  owner, not worth the risk given we're already over target without it.
- **Gamification, Content moderation** — cut, no point value lost (never a
  distinct claimable module in our plan; moderation was a feature choice, not
  a module).

---

## 5. Build Priority

### Phase 1 — Foundation (start immediately, everything else depends on this)
- [ ] Auth + standard user management (Main App)
- [ ] Places CRUD + Place page (Main App)
- [ ] Trips / Organization system core: create/edit/delete trip, add/remove
      members, role gating — **this is a free 2-pt module sitting in our
      existing schema, don't let it slip**
- [ ] Live Service skeleton: WebSocket connect/subscribe + generic
      `POST /broadcast`, presence via Redis
- [ ] Basic chat (DM) wired end-to-end through Live Service
- [ ] Frontend shell: auth flow, profile page, trip page, chat window

### Phase 2 — Core differentiators (the modules that actually justify our point total)
- [ ] Analytics Service: `user_place_interactions` + `user_tag_affinity`
      tables, the EMA affinity-update logic (test this standalone before
      wiring endpoints)
- [ ] `/interactions` (fire-and-forget logging) and `/recommend/places`
      endpoints
- [ ] Public API module: separate `/public/v1` router, API-key guard, rate
      limiting, OpenAPI docs page
- [ ] Backend-as-microservices write-up: make sure the README/demo can
      clearly show the one-directional call rule and each service's single
      responsibility — this module is "free" but only if we can explain it
      well at evaluation

### Phase 3 — Fill in once Phase 1–2 are solid (can slip a bit if time is short)
- [ ] Sentiment analysis on reviews
- [ ] Image tagging on uploaded photos
- [ ] Advanced search/filter/pagination on Places
- [ ] GDPR data export/deletion endpoints
- [ ] ORM cleanup/consistency pass (likely already mostly done by Phase 1)

### Deferred / only if there's real slack near the deadline
- [ ] Multi-language support (3 languages) + RTL — intentionally skipped for
      now per team decision, revisit only if Phase 1–3 finish early

---

---
# Database Architecture

The project uses:

- **PostgreSQL** as the database
- **SQLAlchemy** as the ORM
- **Alembic** for database schema migrations

## Project Structure

```text
app/
├── db/
│   ├── base.py          # SQLAlchemy Base and model registration
│   ├── database.py      # Database engine configuration
│   └── session.py       # Session factory (SessionLocal)
│
├── models/              # All SQLAlchemy models
│   ├── user.py
│   ├── trip.py
│   ├── place.py
│   └── ...
│
├── migrations/          # (optional) project migration helpers
└── main.py

alembic/
│
├── versions/            # Auto-generated migration files
└── env.py               # Alembic configuration

alembic.ini
```

# Team Workflow

To keep the database schema consistent, **all database migrations are managed by a single Migration Owner.**

## Responsibilities

### Team Members

Each developer is responsible for:

- Creating or modifying SQLAlchemy models.
- Opening a Pull Request containing only model changes.
- Not generating or committing Alembic migration files.

Example:

```
models/
    user.py
```

```python
class User(Base):
    ...
```

---

### Migration Owner

The Migration Owner is responsible for:

- Reviewing model changes.
- Generating Alembic migrations.
- Reviewing generated SQL before committing.
- Resolving migration conflicts.
- Maintaining a clean migration history.

---
