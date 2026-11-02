# Chat System Audit — Problems, Bugs & Solutions

> Scope: everything that touches chat — backend REST (`backend/app/routers/conversation.py`, `backend/app/services/chat/`, `backend/app/models/chat/`), the integrations with friends & trips, the realtime service (`Realtime/app/`), and the frontend (`MessagesPage`, `ChatArea`, `Conversation`, `conversationSettings`, `messge`, `useWebSocket`, sidebars).
>
> Snapshot: branch `chat/ui`, commit `7a1cfe8`, 2026-10-31.

> Status note: this audit was refreshed against the current branch. `FIXED` means
> the original behavior was addressed, `PARTIAL` means only part of the finding
> was addressed, `OBSOLETE` means the feature or endpoint was removed, and
> `OPEN` means the finding still applies.

---

## Table of contents

1. [Summary](#1-summary)
2. [Critical — security / authorization](#2-critical--security--authorization)
3. [High — functional bugs](#3-high--functional-bugs)
4. [Medium — data integrity & consistency](#4-medium--data-integrity--consistency)
5. [Frontend bugs](#5-frontend-bugs)
6. [Realtime (WebSocket) service](#6-realtime-websocket-service)
7. [Performance](#7-performance)
8. [Code quality / cleanup](#8-code-quality--cleanup)
9. [Suggested fix order](#9-suggested-fix-order)

---


## 1. Summary

| ID | Severity | Area | Problem |
|----|----------|------|---------|
| C2 | ~~🔴 Critical~~ | Backend | **OBSOLETE:** `/chat/block_unblock_user` was removed; blocking is currently unavailable |
| C3 | ~~🔴 Critical~~ | Backend | **OBSOLETE:** `is_blocked` and the old block model were removed; no replacement user-block design exists |
| C5 | 🔴 Critical | Realtime | WebSocket identity comes from `?user_id=` — anyone can impersonate anyone and join any room |
| H5 | 🟠 High | Backend | **PARTIAL:** conversation names now allow 64 characters, but trip names still allow up to 100 |
| H7 | 🟠 High | Backend | `delete_trip` / `remove_member_from_trip` crash when the trip has no conversation |
| H8 | 🟠 High | Backend | **OPEN:** unread-count query and one `last_read_at` write improved, but datetime handling remains inconsistent |
| H9 | 🟠 High | Frontend | No realtime: new messages only appear after reload/navigation |
| H10 | ~~🟠 High~~ | Frontend | **OBSOLETE:** blocked-user behavior was removed with the blocking feature |
| H11 | 🟠 High | Frontend | Failed send leaves message stuck as "sending" forever, no error shown |
| H12 | 🟠 High | Frontend | **PARTIAL:** page indices are validated and pages are capped at 30, but there is no `hasMore`/in-flight ref guard |
| H13 | 🟠 High | Frontend | Offset pagination + newly sent messages → duplicated messages when scrolling up |
| H14 | 🟠 High | Frontend | Switching conversations quickly mixes data / skips the first load |
| M1–M8 | 🟡 Medium | Backend/DB | **PARTIAL:** duplicate-member checks and transaction paths changed; database uniqueness, indexes, swallowed errors, and other issues remain |
| F1–F10 | 🟡 Medium | Frontend | State mutation in render, wrong timezones, stale badges, type mismatches, … |
| R1–R12 | 🟡 Medium | Realtime | **OPEN:** service is still a demo with authentication, room, error-handling, persistence, and deployment problems |

---

### Current branch status

- **C2/C3: OBSOLETE.** The block/unblock route, service, and `is_blocked` membership field were removed in commit `10cfc6b`. The original security bug is gone because the feature is gone; per-user blocking is not implemented.
- **H5: PARTIAL.** Conversation names and the database column now allow 64 characters (`7a1cfe8` / migration `8902972af853`). `Trip.name` still allows 100 characters, and trip creation still commits before creating its conversation.
- **H8: PARTIAL.** Unread counting now compares messages to `last_read_at`, and the write uses UTC (`ae94cdf`). The database columns/defaults and frontend timestamp parsing still need a consistent UTC policy.
- **H12: PARTIAL.** The messages endpoint now rejects `index < 1` and returns 30-message pages (`220f445`). The frontend still lacks `hasMore` and a ref-based in-flight guard.
- **M1: PARTIAL.** Application-level duplicate checks and `flush()`-based conversation creation were added (`20bc500`), but there is still no database unique constraint on `(conversation_id, user_id)`.
- **M4: OPEN.** The `detais` typo is still present in `create_conversation_member`.
- **F3: FIXED in the current working tree.** `Message` no longer requires the unused `isLast` prop.
- **H10: OBSOLETE.** It depended on the removed blocking behavior; blocked-user UI is not currently a supported flow.

## 2. Critical — security / authorization

---

### C2. Anyone can block/unblock anyone in any conversation — OBSOLETE

**Current status:** the `PATCH /chat/block_unblock_user` route and its service
function were removed in commit `10cfc6b`. This closes the original endpoint
authorization bug by removing the feature, but it does not implement blocking.
The replacement behavior described below remains a product decision for a future
implementation.

**Where:** [backend/app/services/chat/conversation.py:261-282](backend/app/services/chat/conversation.py#L261-L282)

The function checks that the conversation and target exist, but **never checks that the caller is a member** of the conversation. Also:
- It uses `.one()` → if the target isn't a member, `NoResultFound` → 500 (the `if not target_member` line is dead code).
- It's a **toggle**: two quick clicks / retries flip the state back. The client guesses the new state instead of reading it from the server.

**Former solution:**
```python
def block_unblock_user(session, user, conversation_id, target_id) -> bool:
    if target_id == user.id:
        raise HTTPException(400, "can't block yourself")
    me = get_my_conversation_membership(conversation_id, user, session)
    if not me or me.is_blocked:
        raise HTTPException(403, "You are not a member of this conversation")
    target = session.exec(select(ConversationMember).where(
        ConversationMember.conversation_id == conversation_id,
        ConversationMember.user_id == target_id)).first()
    if not target:
        raise HTTPException(404, "Member Not Found")
    ...
```
And replace the toggle with an explicit state: `PATCH /chat/block?conversation_id=..&target_user=..&blocked=true|false` (idempotent), return the resulting state, and have the frontend use the returned value.

---

### C3. The blocking model itself is wrong — OBSOLETE

**Current status:** `ConversationMember.is_blocked` was removed and
`is_conversation_member` no longer checks it. The old kick-like blocking behavior
therefore no longer exists. There is currently no per-user block model, so the
expected DM/group behavior is not implemented.

**Where:** `ConversationMember.is_blocked` ([conversation_member.py:32](backend/app/models/chat/conversation_member.py#L32)) + `is_conversation_member` ([conversation.py:352-360](backend/app/services/chat/conversation.py#L352-L360))

Blocking sets `is_blocked=True` on the **target's** membership row, and `is_conversation_member` treats a blocked member as a non-member. Consequences:

| Scenario | What happens today | Expected |
|---|---|---|
| A blocks B in a DM | B can no longer read **or** send; A can still send to B | Neither can message the other, both still see history; only A can unblock |
| B (blocked) blocks A back | Works (no membership check) → both locked out, nobody can unblock the other cleanly | — |
| Group chat: any member clicks "block" on someone | That person is effectively **kicked** from the trip chat | Only organizers/creator can mute/remove; a regular "block" should only hide messages for the blocker |
| Who blocked whom? | Not stored — any member can unblock | Only the blocker can unblock |

**Former solution:**
1. Store blocks per **user pair**, not per membership row:
   ```python
   class UserBlock(SQLModel, table=True):
       __tablename__ = "user_blocks"
       blocker_id: str = Field(foreign_key="users.id", primary_key=True, max_length=7)
       blocked_id: str = Field(foreign_key="users.id", primary_key=True, max_length=7)
       created_at: datetime = Field(default_factory=utcnow)
   ```
2. **DM**: if a block exists in either direction, `create_message` rejects with 403; both users can still read history. Only `blocker_id` can delete the row.
3. **Group**: don't let regular members kick others. Use the trip roles (`require_permission(..., "member:remove")`) for removal; per-user block in a group just filters the blocked person's messages out for the blocker on the client.
4. Keep `is_conversation_member` meaning only "has a membership row".

---

### C5. WebSocket service has no authentication

See [R1](#r1-no-authentication-on-the-websocket) — the user id comes from the query string, so anyone can connect as anyone, join any room and read/spoof messages. Must be fixed before the realtime service is wired to the real chat.

---

## 3. High — functional bugs

### H5. Trip names longer than 32 chars break trip creation — PARTIAL

**Current status:** `Conversation.name` and its database column were extended to
64 characters in commit `7a1cfe8`/migration `8902972af853`. The original 32-character
failure is addressed, but `Trip.name` still permits 100 characters, so a trip name
between 65 and 100 characters can still fail when copied to the conversation.

`create_trip` commits the trip **first**, then `create_group_conversation` fails on insert → the API returns an error but the trip exists, with no conversation.

**Remaining work:** align the limits or truncate deliberately. Trip creation still
commits the trip before creating the conversation, so the transaction issue also
remains.

---

### H7. Trips without a conversation can't be deleted / members can't be removed

**Where:** [trip_service.py:350](backend/app/services/trips/trip_service.py#L350), [trip_service.py:371](backend/app/services/trips/trip_service.py#L371)

`delete_conversation(None)` raises 404 `HTTPException`, `remove_user_from_conversation(None, ...)` raises `ValueError` → the trip operation fails. Any trip created before chat existed, or hit by [H5](#h5-trip-names-longer-than-32-chars-break-trip-creation), is stuck.

Also in `delete_trip`, the conversation is deleted and committed **before** the trip — if the trip deletion fails afterwards, the chat is gone but the trip remains.

**Solution:** guard with `if trip.conversation_id:`, fetch the trip once, and delete conversation + trip in a single commit.

---

### H8. Datetimes are inconsistent (naive vs aware, local vs UTC)

**Where:**
- DB columns are `sa.DateTime()` (no timezone) — [ab27289fb3b5](backend/alembic/versions/ab27289fb3b5_chat_database_tables.py)
- `Message.created_at` → `datetime.now(timezone.utc)` (aware UTC)
- `patch_last_read_at` and `create_message` use aware UTC values, but the database columns still omit timezone information
- `ConversationMember.last_read_at` default → `datetime.min` (naive), and rows that existed before migration `923f2fa40c29` have `NULL`

**Impact:** if the server/container TZ isn't UTC, `last_read_at` is shifted by hours → messages wrongly counted read/unread. `NULL` rows compare as `NULL` → unread count always 0 for older memberships. Frontend parses naive strings as local time → wrong sort/time display.

**Solution:**
1. One helper: `def utcnow(): return datetime.now(timezone.utc)` used everywhere.
2. Migration to `sa.DateTime(timezone=True)` for `messages.created_at`, `conversations.*_at`, `conversation_members.*_at`.
3. `last_read_at` default = `joined_at` (not `datetime.min`), backfill `NULL`s: `UPDATE conversation_members SET last_read_at = joined_at WHERE last_read_at IS NULL;` then make it `NOT NULL`.

---

### H9 – H14 (frontend high-severity) → see [section 5](#5-frontend-bugs).

---

## 4. Medium — data integrity & consistency

### M1. No unique constraint on `(conversation_id, user_id)`
A user can be added twice to the same conversation (`add_new_member_to_group` doesn't check; retries can double-insert). Then `.one()` calls explode and `get_other_pair_conv_member` returns 500 ("Members Count is not right").
**Fix:** migration adding `UniqueConstraint("conversation_id", "user_id")`, and catch `IntegrityError` → treat as "already a member".

### M2. Member-add failures are swallowed in trip flows
[trip_memebership_service.py:148-151](backend/app/services/trips/trip_memebership_service.py#L148-L151) and [:403-412](backend/app/services/trips/trip_memebership_service.py#L403-L412) — `except: print(...)` / `except Exception: pass`. The user joins the trip but silently isn't in the group chat, with no way to recover.
**Fix:** add the `TripMember` and `ConversationMember` in the same transaction and commit once; if the chat insert fails, the join fails. Optionally provide a "sync" helper that adds missing trip members to the conversation.

### M4. Typo raises `TypeError` instead of 400
[conversation.py:227](backend/app/services/chat/conversation.py#L227): `HTTPException(status_code=400, detais=...)` → `TypeError: unexpected keyword 'detais'`.
**Fix:** `detail=`.

### M5. Unfriending wipes the entire DM history (for both users)
[friends.py:150-151](backend/app/services/friends.py#L150-L151) deletes the conversation and all messages. Re-friending creates a brand-new empty conversation. Also anyone can trigger this instantly for the other person.
**Fix (product decision):** keep the conversation and just forbid sending while not friends (or archive it). Reuse it on re-friend via `does_conversation_exist_between_pair`.

### M6. No foreign keys / cascades for `conversation_id` references
`Friendship.conversation_id` and `Trip.conversation_id` are plain strings; deleting a conversation through a lifecycle path can leave dangling ids. `delete_conversation` manually deletes messages/members in Python.
**Fix:** add FKs with `ondelete="SET NULL"` on friendship/trip, and `ondelete="CASCADE"` on `messages.conversation_id` and `conversation_members.conversation_id`; then `delete_conversation` is a single `session.delete(conv)`.

### M7. Server accepts whitespace-only messages
`MessageCreate.content` is `min_length=1` only; `"   "` is accepted. The UI trims, but the API doesn't.
**Fix:** a `field_validator` that strips and rejects empty content.

### M8. Dead / wrong helpers & schemas
- `get_conversation_members` ([conversation.py:244](backend/app/services/chat/conversation.py#L244)) returns a list of **booleans** (`member.user_id != user.id for ...`).
- `ConversationMemberRead.last_read` refers to a column that was dropped.
- `ConversationMember.last_message` FK is never written.
- `ConversationPairCreate` (`receiver`, `init_msg`) unused.
- Migration `923f2fa40c29` downgrade uses `drop_constraint(None, ...)` → downgrade crashes.
**Fix:** delete unused code, fix or remove the schema, give the FK a name in the migration.

### M9. Sending messages isn't rate-limited
slowapi is already installed ([limiter.py](backend/app/utils/limiter.py)), but its key function is the `x-api-key` header — it doesn't apply to logged-in chat users. `POST /chat/message` can be spammed.
**Fix:** a second limiter keyed by user id (from the auth cookie/JWT) e.g. `@limiter.limit("30/minute", key_func=user_key)` on `post_message`.

---

## 5. Frontend bugs

### H9. No realtime delivery
`ChatArea` only fetches messages on mount/conversation change. The other user's messages appear only after reload or switching conversations. The sidebar unread badge ([DesktopSideBar.tsx:36-48](frontend/src/components/DesktopSideBar.tsx#L36-L48), [MobileSideBar.tsx:34](frontend/src/components/MobileSideBar.tsx#L34)) is fetched once on mount and never updated.
**Fix (short-term):** poll `/chat/messages?after=<last_id>` every few seconds while a conversation is open, and poll `/chat/unreads` periodically / on route change.
**Fix (proper):** wire the realtime service (after fixing [section 6](#6-realtime-websocket-service)) — backend publishes `message.created` after `create_message` commits, the client appends it if `conversation_id` matches, otherwise bumps that conversation's `unreadCount` and moves it to the top.

### H10. Blocked users see "Conversation Not Found"
[ChatArea.tsx:62-77](frontend/src/components/ChatArea.tsx#L62-L77): `get_conversation` succeeds, but `load_messages` gets 403 (blocked = non-member, see [C3](#c3-the-blocking-model-itself-is-wrong)) → `catch` → `convFound` stays false. The `!isBlockedUser && <form>` branch at line 216 is never reached in that state.
**Fix:** after redesigning blocks (C3), blocked users can still read; the UI shows a "You can't reply to this conversation" banner instead of the form.

### H11. Failed sends stay "sending" forever
[ChatArea.tsx:86-124](frontend/src/components/ChatArea.tsx#L86-L124): empty `catch {}` — no toast, no retry, no failed state. Also on success only the `id` is replaced: `created_at` stays `"now"` and `status` is never updated (and `status` isn't even in the `ChatMessage` type).
**Fix:**
```ts
try {
  const res = await customFetch("/chat/message", {...})
  setMessages(ms => ms.map(m => m.id === tmpId ? { ...res.data, status: "sent" } : m))
  update_conversations(conversation_id, text)
} catch (e) {
  setMessages(ms => ms.map(m => m.id === tmpId ? { ...m, status: "failed" } : m))
  showToast("Message not sent", "error")
}
```
Render a "retry" action on `failed` messages, and add `status?: "sending" | "sent" | "failed"` to `ChatMessage`.

### H12. Infinite pagination requests at the top
[ChatArea.tsx:43-60, 127-136](frontend/src/components/ChatArea.tsx#L127-L136): there's no `hasMore` flag. When the server returns `[]`, `setIndex(page)` still advances, so every scroll event at the top fires another request (index 5, 6, 7, …). The `loading` guard reads a stale state value, so a burst of scroll events can fire several requests before re-render.
**Fix:** keep `hasMore` (false when `data.length < 30`) and use a `useRef` for the in-flight flag:
```ts
const loadingRef = useRef(false)
if (loadingRef.current || !hasMore) return
loadingRef.current = true
```

### H13. Offset pagination duplicates messages
Pages are `OFFSET (index-1)*30` ordered by newest first. After you send (or receive) N messages, page 2 is shifted by N → the oldest N messages of page 1 are fetched again and rendered twice (same `key` → React warnings too).
**Fix:** cursor pagination: `GET /chat/messages?conversation_id=..&before=<oldest_message_created_at or id>&limit=30` → `WHERE created_at < :before ORDER BY created_at DESC LIMIT 30`. Also gives you `after=` for polling (H9).

### H14. Race conditions when switching conversations
[ChatArea.tsx:79-83](frontend/src/components/ChatArea.tsx#L79-L83):
- Responses from the previous conversation can arrive after the switch and overwrite the new one's messages (no abort / no id check).
- If a load is in progress when switching, `load_messages(1)` for the new conversation returns early because `loading` is true → empty chat.
- `convFound` / `conv` / `isBlockedUser` / `hasMore` are not reset → old header shown briefly, or stale header on error.
**Fix:** reset all per-conversation state in the effect, use an `AbortController` (pass `signal` to `customFetch`) and abort in the cleanup; or simply render `<ChatArea key={id} …/>` in `MessagesPage` so React remounts it per conversation.

### F1. Mutating state during render
[ChatArea.tsx:206-208](frontend/src/components/ChatArea.tsx#L206-L208) writes `message.sender_id`, `message.full_name`, `message.img` on objects held in state. Worse, `sender_id` is overwritten with `''` when the sender is no longer a member (e.g. left the trip) → message loses its author permanently.
**Fix:** compute display values without mutating:
```tsx
const member = membersById.get(message.sender_id)
<Message message={message} author={member} isHead={isHead} />
```
(`membersById` from a `useMemo` over `conv.members`). Show "former member" for unknown senders.

### F2. Times shown in UTC, not local time
[messge.tsx:17-18](frontend/src/components/messge.tsx#L17-L18) regex-extracts date/hour from the raw string, so it shows server UTC time. Combined with naive timestamps ([H8](#h8-datetimes-are-inconsistent-naive-vs-aware-local-vs-utc)), `new Date(updated_at)` in `MessagesPage` is parsed as *local* time.
**Fix:** after the backend returns ISO strings with `Z`/offset, use `new Date(created_at).toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"})`.

### F3. `isLast` prop is required but never passed
[messge.tsx:15](frontend/src/components/messge.tsx#L15) — TS error, and it's unused. Remove it or make it optional. (Also rename the file `messge.tsx` → `Message.tsx`.)

### F4. Type mismatches with the API
- [Conversation.tsx:13](frontend/src/components/Conversation.tsx#L13): `isUserBlocked` but the API sends `isBlockedUser`.
- `members: [{...}]` is a **tuple of one element**; should be `Array<{...}>` / `Member[]`.
- `updateUserCallBack` in `ChatArea` spreads `conversation` that may be `undefined` (TS error).
- `ChatMessage` lacks `status`.
**Fix:** generate or hand-write one `types/chat.ts` mirroring `t_conversation`, `t_messageMember`, `MessageRead`.

### F5. Settings modal trusts its own guess
[conversationSettings.tsx:19-22](frontend/src/components/conversationSettings.tsx#L19-L22) sets `isBlocked: newState` regardless of what the server did (toggle). Shows "block" buttons for every member of a group, to every member. Error toast prints the raw user id.
**Fix:** use the server response (after C2); only show moderation actions to trip organizers/creator in group chats; use `full_name` in messages; add `alt` to images.

### F6. Unread state isn't consistent
- `handle_select` resets `unreadCount` locally, but opening a conversation via URL (`/messages/:id` on page load) doesn't reset it in the list.
- The sidebar badge isn't decremented after reading.
- `PATCH last_read_at` happens before the user has actually seen messages that arrive later.
**Fix:** reset the list entry inside the effect that PATCHes `last_read_at`, expose a shared unread store/context (or refetch `/chat/unreads` after PATCH), and PATCH again when new messages arrive while the chat is open.

### F7. Conversation list issues
[MessagesPage.tsx](frontend/src/pages/MessagesPage.tsx):
- Search is case-sensitive (`conv.name.includes(searchDraft)`, line 99) → use `toLowerCase()`.
- `filter(conv => cond ? x : conv)` returns an object as a boolean — works by accident; write `!unreadFilter || conv.unreadCount > 0`.
- "Found No Conversation" isn't shown when filters return nothing (checks `conversations.length`, not the filtered length).
- Success toast "Conversation Loaded" on every visit (line 35) — noisy, remove.
- `selected_conversation` state is set but never used.
- `<label htmlFor=...>` used as a wrapper for buttons / with ids that don't exist → accessibility noise; use `<div>`.

### F8. Optimistic message has no grouping/time info
Optimistic message uses `created_at: "now"` (line 92) — never replaced (H11), and grouping (`isHead`) ignores time gaps. Minor UX: also group by day and show date separators.

### F9. Auto-scroll / layout
`ChatArea` is `h-screen` inside a page that's also `h-screen` → on mobile with the bottom nav (`max-md:mb-14`) content can be clipped. `messageRef` is created but unused. Consider `h-full` and scrolling to bottom when *you* send a message while scrolled up.

### F10. Demo WebSocket page is shipped in the app
[App.tsx:67](frontend/src/App.tsx#L67) routes `/notifiacations` (typo) to `WebSocketDemo`, which connects to hardcoded `ws://127.0.0.1:8000/ws?user_id=usr0001` — impersonation demo, and mixed-content blocked on HTTPS. Remove the route until realtime is real. `useWebSocket` also has no reconnect/backoff.

---

## 6. Realtime (WebSocket) service

`Realtime/app/` is currently a prototype, **not connected** to the real chat. Problems to fix before wiring it in:

#### R1. No authentication on the WebSocket
[main.py:34](Realtime/app/main.py#L34): `user_id = websocket.query_params.get("user_id")`. `secu.py` has a `verify_token` but it's commented out and the module itself can't import (`APIRouter` undefined, `app.core.config` / `app.services.connection_manager` don't exist in this service).
**Fix:** read the same auth cookie/JWT the backend uses (cookies are sent on the WS handshake when same-origin through nginx), verify with the shared secret, close with `1008` on failure.

#### R2. Clients can join any room — and join *other* users
[main.py:62-66](Realtime/app/main.py#L62-L66): `join` uses `raw_event["conversation_id"]` and `raw_event["username"]` from the client, no membership check.
**Fix:** don't let clients "join" at all. On connect, load the user's conversation ids from the DB (or have the backend push events addressed to user ids — simplest: backend sends `{to_user_ids, event}` and the service just delivers per user).

#### R3. Messages are relayed raw, unvalidated and unpersisted
`chat_message` forwards whatever JSON the client sent (sender fields spoofable), nothing is saved, the REST API never sees it.
**Fix:** keep **REST as the only write path** (`POST /chat/message` persists + validates + checks membership/block), then the backend publishes `message.created` to the realtime service (Redis pub/sub is already hinted at by `REDIS_HOST`, or an internal HTTP endpoint). The socket is only for server → client delivery (+ typing indicators).

#### R4. `send_to_notification` is never awaited
[main.py:52](Realtime/app/main.py#L52) — coroutine created and dropped ("coroutine was never awaited"). Add `await`.

#### R5. Typing in an unknown room crashes the socket
[manager.py:47-50](Realtime/app/manager.py#L47-L50) iterates `self.rooms.get(conversation_id)` which can be `None` → `TypeError`. Any missing key in `raw_event[...]` → `KeyError`. Both escape the loop.
**Fix:** validate every event with pydantic (`TypeAdapter` over a discriminated union), `continue` on bad input, `rooms.get(id, set())`.

#### R6. Connections leak on any non-disconnect error
Only `WebSocketDisconnect` is caught ([main.py:85](Realtime/app/main.py#L85)); any other exception skips `manager.disconnect`.
**Fix:** `try: ... finally: manager.disconnect(websocket, user_id)`.

#### R7. `delete_user_from_room` is a no-op
[manager.py:60-61](Realtime/app/manager.py#L60-L61) — users are never removed from rooms; rooms grow forever. Also it's called even if the user still has other tabs open.
**Fix:** only remove from rooms when the user's last connection closes, and drop empty rooms.

#### R8. Sender's other tabs don't receive their own message
`send_to_all_users` excludes by user id, so a second tab of the sender never sees the message. Exclude by websocket instead (or don't exclude and dedupe by message id client-side).

#### R9. `services.create_chat_message` is broken
Calls `manager.send_to_users` (doesn't exist); `ChatMessage` has no `id` field. `ChatMessageEvent.type` is `"chat.message"` while `main.py` handles `"chat_message"`. Messages/notifications are stored in in-memory lists (lost on restart, unbounded).

#### R10. `notification.py` doesn't run
`Notificatio` undefined, `connect()` called without `channel_id`, `broadcast()` missing args, `send_push_notification` iterates dict keys. It isn't imported, so either delete it or rewrite it.

#### R11. Unauthenticated REST endpoints
`GET /messages/{conversation_id}` and `GET /notifications/{user_id}` return data to anyone. Remove (the backend owns history) or authenticate.

#### R12. Deployment
- Port `8000:8000` exposed directly to the host ([docker-compose.yml:110-111](docker-compose.yml#L110-L111)); nginx has no `/ws` location, so the browser would have to hit a different origin (no cookies, mixed content on HTTPS).
- The service is only on `public-net` — it can't reach Postgres/Redis/backend on `backend_net`.
- `print(raw_event)` logs every message's content.
**Fix:** add to nginx:
```nginx
location /ws {
    proxy_pass http://realtime_service:8000/ws;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_read_timeout 3600s;
}
```
remove the published port, put the service on `backend_net`, use `logging` instead of `print`. Run a single worker (in-memory connection map) or use Redis pub/sub for fan-out across workers.

---

## 7. Performance

| Problem | Where | Fix |
|---|---|---|
| **N+1 queries** on `/chat/conversations`: for each conversation → membership, last message, unread messages, other member, then `get_user_by_id` per member. 20 group chats × 10 members ≈ 300+ queries | [conversation.py:162-173](backend/app/services/chat/conversation.py#L162-L173), [:80-137](backend/app/services/chat/conversation.py#L80-L137) | One query for memberships + `selectinload(Conversation.members).selectinload(ConversationMember.user).selectinload(User.profile)`; last message via `DISTINCT ON (conversation_id)` or a lateral subquery; unread counts via one `GROUP BY` |
| Unread count loads every unread row: `len(session.exec(select(Message)...).all())` | [conversation.py:104-109](backend/app/services/chat/conversation.py#L104-L109) | `select(func.count()).select_from(Message).where(...)` |
| No indexes on chat tables | migrations | `Index("ix_messages_conv_created", "conversation_id", "created_at")`, `Index("ix_members_user", "user_id")`, unique `(conversation_id, user_id)` |
| Conversation list returns the full member list for every conversation (incl. groups) | `t_conversation.members` | Return members only in `GET /chat/conversation?id=`; the list needs name/image/last message/unread only |
| Unread badge + online friends refetched only on mount | sidebars | A light `/chat/unreads` poll (30s) or a realtime event |

---

## 8. Code quality / cleanup

- **Bare `except:`** everywhere in `services/chat/conversation.py` hide real errors (and would also catch any `HTTPException` raised inside the `try`, turning a 4xx into a 500). Catch specific exceptions (`SQLAlchemyError`, `ValidationError`) and always `session.rollback()`.
- **Services raise `HTTPException`** while trip/friend services raise `ValueError` — mixed conventions. Services raise domain errors; routers translate them.
- **Duplicated imports** (`Session`, `User` imported twice; `TYPE_CHECKING`, `TripMember`, `ValidationError`, `delete` unused).
- **Naming**: `t_conversation`, `t_messageMember` → `ConversationSummary`, `ConversationMemberInfo`; mixed camelCase/snake_case in API fields (`lastMessage`, `unreadCount`, `updated_at`) — pick one (FastAPI can alias).
- `get_conversation` **mutates the ORM object** (`conv.name = other.profile.full_name`) — if anything commits later in the request, the DM name gets saved to the DB. Use a local variable.
- `get_other_pair_conv_member` raises 500 if a DM doesn't have exactly 2 members (e.g. a user was deleted) — degrade gracefully ("Deleted user").
- Delete dead code: commented blocks in `main.py`, `get_demo_participants`, `does_trip_have_conversation`, `ConversationPairCreate`, `test_chat.html`/`no.html`/`htmlChat.html` demos; the empty `realtime/` (lowercase) directory duplicating `Realtime/`.
- Frontend `customFetch` reads `json.message` — fine with the custom handler, but it calls `res.json()` on non-JSON error bodies (e.g. nginx 502 HTML) → throws a parse error instead of a clean message. Wrap in `try`.
- Add tests: membership checks (C2), pagination (H13), block rules (C3).

---

## 9. Suggested fix order

1. **Security (do first, small changes):** C5/R1-R2 (authenticate the WebSocket), F10 (remove demo route). C2/C3 are obsolete until blocking is reintroduced.
2. **Correctness of data:** M4 (typo), H7, H8 (UTC everywhere + migration + backfill), H5 (name length).
3. **Integrity:** M1 (unique constraint), M2 (single transaction), M6 (FKs/cascades), M7, M9.
4. **Frontend reliability:** H11 (failed sends), H12/H13 (cursor pagination + `hasMore`), H14 (`key={id}` remount + abort), F1, F2, F4, F6, F7.
5. **Blocking redesign:** C3 + H10 + F5 (needs a migration and a product decision).
6. **Realtime:** R1–R12, then H9 (live messages + unread badge). Until then, short polling is an acceptable stopgap.
7. **Performance & cleanup:** section 7 and 8.
