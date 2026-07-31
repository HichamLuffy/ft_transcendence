# TRIPS

## Trip creation flow (multi-step)
- [ ] Trip basics (name, destination, date range)
- [ ] Trip Type (solo traveling vs trip crew)
- [ ] Invite members (search + invite link)
- [ ] Trip goal/theme (optional tags)
- [ ] Confirmation summary

## Trips tab on Profile
- [ ] List upcoming trips
- [ ] List past trips

## Trip Crew

### Header
- [ ] Cover photo
- [ ] Trip name
- [ ] Destination + dates
- [ ] Members avatar stack

### Shared recommendations
- [ ] Crew-aware recommendations ("matches all crew members' interests")

### Trip state
- [ ] Active trip
- [ ] Upcoming trip
- [ ] Ended/Archived trip

### Action bar
- [ ] Invite member
- [ ] Open group chat
- [ ] Trip settings
- [ ] Overflow menu
  - [ ] Leave trip
  - [ ] Archive trip

### Trip goal card
- [ ] Display trip goal/theme

### Member management
- [ ] Member list
- [ ] Pending invites
- [ ] Remove member (creator only)

### Shared itinerary
- [ ] Day tabs
- [ ] Activities list
- [ ] Activity suggester avatar
- [ ] Group consensus indicator
- [ ] Add activity
- [ ] Edit activity
- [ ] Remove activity

### Group compatibility
- [ ] Shared interest tags
- [ ] Harmony %

---

# PHASES

## Phase 1 - Database
- [ ] Create `trips` table
- [ ] Create `trip_members` table
- [ ] Create `trip_invitations` table
- [ ] Create `trip_itinerary_days` table
- [ ] Create `trip_activities` table
- [ ] Create `trip_goal_tags` table (optional)
- [ ] Add foreign keys and constraints
- [ ] Create Alembic migration
- [ ] Test migration up/down

---

## Phase 2 - Backend APIs

### Trips
- [ ] Create trip
- [ ] Get trip
- [ ] Update trip
- [ ] Delete trip
- [ ] List my trips
- [ ] Separate upcoming/past trips

### Invitations
- [ ] Search users
- [ ] Invite member
- [ ] Generate invite link
- [ ] Accept invitation
- [ ] Reject invitation

### Members
- [ ] Join crew
- [ ] Leave crew
- [ ] Remove member
- [ ] Creator permission checks

### Itinerary
- [ ] Create itinerary day
- [ ] Add activity
- [ ] Update activity
- [ ] Delete activity
- [ ] Get itinerary

### Permissions
- [ ] Creator permissions
- [ ] Member permissions
- [ ] Prevent unauthorized actions

---

## Phase 3 - Frontend

### Trip Creation Wizard
- [ ] Step 1 - Basics
- [ ] Step 2 - Trip Type
- [ ] Step 3 - Invite Members
- [ ] Step 4 - Goal/Theme
- [ ] Step 5 - Confirmation

### Profile
- [ ] Upcoming Trips section
- [ ] Past Trips section

### Trip Crew Page
- [ ] Header
- [ ] Action bar
- [ ] Goal card
- [ ] Members section
- [ ] Shared itinerary
- [ ] Pending invitations

---

## Phase 4 - Smart Features & Polish

### Recommendations
- [ ] Crew-aware recommendations
- [ ] Recommendations based on shared interests

### Compatibility
- [ ] Shared tags calculation
- [ ] Harmony score

### Trip Lifecycle
- [ ] Automatically mark trip as completed
- [ ] Archive completed trips

### Polish
- [ ] Loading states
- [ ] Empty states
- [ ] Error handling
- [ ] Validation
- [ ] Responsive UI