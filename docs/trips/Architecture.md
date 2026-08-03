# Waypoint — Architecture & Database Schema (v2, Scoped-Down)

> Reflects the scope cuts: no Feed/Posts, City Guide generalized to Place pages, SmartMatch removed, adaptive recommendation engine, merged Bucket List / Saved Places.

---

## 1. What Changed and Why (Summary for the Team)

| Removed | Replaced With | Complexity Impact |
|---|---|---|
| Feed (posts, likes, comments, stories) | Places recommendation scroll (infinite scroll of place cards) | Large reduction — no post CRUD, no comment threads, no story expiry logic |
| SmartMatch (matching, pending requests, travel twins) | Mutual friends on profile | Large reduction — no match-scoring page, no dedicated match service |
| City Guide (city-only) | Generic Place page (any place, city or specific spot, via parent/child relation) | No added complexity — same page template reused |
| Point system / Bounty / Rank tiers | Plain factual stats only (countries, cities, distance) | Reduction — no scoring formula, no tier badge logic |
| Bucket List **and** Saved Places (two systems) | One merged `bucket_list` table, two display styles | Reduction — avoids building duplicate systems |
| Nearby Cities on Place sidebar | Removed | Small reduction |
| Saved Places shortcut (left sidebar) | Removed (folded into Bucket List) | Small reduction |

**Net effect: this is a meaningfully smaller backend than the original plan.** The remaining hard parts are: the recommendation/adaptive scoring logic, Trip Crew's itinerary consensus, and the Live Service. Everything else is now standard CRUD.

---

## 2. Full Database Schema

### 2.1 Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ VISITED_PLACES : logs
    USERS ||--o{ BUCKET_LIST : wants
    USERS ||--o{ REVIEWS : writes
    USERS ||--o{ LIKES : gives
    USERS ||--o{ FOLLOWS : follows
    USERS ||--o{ USER_TRAVEL_TAGS : has
    USERS ||--o{ USER_PLACE_INTERACTIONS : generates
    USERS ||--o{ USER_TAG_AFFINITY : has
    USERS ||--o{ TRIP_MEMBERS : joins
    USERS ||--o{ CONVERSATION_MEMBERS : joins
    USERS ||--o{ MESSAGES : sends
    USERS ||--o{ NOTIFICATIONS : receives

    PLACES ||--o{ PLACES : "parent of"
    PLACES ||--o{ PLACE_TAGS : tagged
    PLACES ||--o{ REVIEWS : receives
    PLACES ||--o{ VISITED_PLACES : logged_as
    PLACES ||--o{ BUCKET_LIST : wished_for
    PLACES ||--o{ TRIP_ACTIVITIES : referenced_by
    PLACES ||--o{ USER_PLACE_INTERACTIONS : tracked_by

    REVIEWS ||--o{ LIKES : receives

    TRIPS ||--o{ TRIP_MEMBERS : has
    TRIPS ||--o{ TRIP_THEME_TAGS : has
    TRIPS ||--o{ TRIP_ACTIVITIES : has
    TRIPS ||--o{ CONVERSATIONS : has

    TRIP_ACTIVITIES ||--o{ TRIP_ACTIVITY_CONFIRMATIONS : has

    CONVERSATIONS ||--o{ CONVERSATION_MEMBERS : has
    CONVERSATIONS ||--o{ MESSAGES : contains
```


## 3. Updated Service Map (Modular Monolith + One Real Microservice)

```
┌───────────────────────────────────────────────┐
│         Main App — Modular Monolith            │
│         (NestJS, one Postgres database)         │
│                                                 │
│  /auth      → users, user_travel_tags           │
│  /places    → places, place_tags, reviews,      │
│               likes, visited_places, bucket_list│
│  /trips     → trips, trip_members,              │
│               trip_activities, confirmations,   │
│               trip_expenses_blob                │
│  /social    → follows, notifications            │
└──────────────────┬──────────────────────────────┘
                    │ REST call
                    ▼
          ┌───────────────────┐
          │   Live Service      │  (Go, WebSocket)
          │  chat delivery,     │
          │  presence,          │
          │  live notifications,│
          │  live itinerary sync│
          └───────────────────┘

┌───────────────────────────────────────────────┐
│    Analytics/Recommendation Service (Python)    │
│                                                 │
│  - user_place_interactions logging              │
│  - user_tag_affinity computation (adaptive)     │
│  - place scoring (content-based + affinity)     │
│  - place-to-place similarity                    │
│  - sentiment analysis on reviews                │
│  - image tagging on uploaded photos              │
│  - content moderation checks                     │
└───────────────────────────────────────────────┘
```

Two services total, plus the frontend. This is a realistic scope for 4 months and directly answers the "backend as microservices" module with a clean, defensible split: the modular monolith handles everything transactional/CRUD, Live handles real-time delivery, Analytics handles anything AI/ML-flavored — three genuinely distinct responsibilities, not an arbitrary split.

---

## 8. What This Means for Module Coverage (Recap)

This schema still supports every module we mapped earlier: Organizations (Trips), Standard User Management, Recommendation System (now genuinely adaptive), Content Moderation, Sentiment Analysis, Image Recognition, ORM, ORM-backed notification system, file upload (reviews/receipts), advanced search (place filters), and ties cleanly into the modular-monolith-plus-Live-service microservices story.

Still outstanding from the earlier gap analysis and unaffected by this rescoping: **Public API (5 documented endpoints)**, **Advanced Permissions (admin/moderator roles)**, and **Analytics Dashboard (real charts, not just stat cards)** — these three still need to be deliberately built regardless of the cuts made here.