# Public API — Problems & Bugs

Review of the public API feature (API key generation + `X-API-Key` authentication).

Files reviewed:
- `backend/app/services/public_api.py`
- `backend/app/models/public_api.py`
- `backend/app/dependencies.py` (`get_current_user_api`)
- `backend/app/routers/users.py` (`/users/me/api_key`)
- `backend/app/routers/city.py` (`/city/all/`, the only endpoint that accepts an API key)
- `backend/alembic/versions/32e60e3f813b_*`, `0df8fc49a6d1_*`
- `frontend/src/components/PublicApi.tsx`

Severity: 🔴 bug (breaks something) · 🟠 design / security issue · 🟡 cleanup / UX

---

## 1. 🔴 Deleting a key breaks for the second user (unique constraint on `""`)

### Problem
`delete_api_key` does not delete the row, it sets `hash_key = ""`:

```python
api.hash_key = ""
session.add(api)
session.commit()
```

But `hash_key` is declared `unique=True` (model and migration `0df8fc49a6d1`).
The first user who deletes their key stores `""`. When a **second** user deletes
their key, the DB tries to store another `""` → `IntegrityError` → the `except`
catches it and the user gets `500 failed to delete api key`. After that, nobody
else can ever delete a key.

Side effect: deleting twice "succeeds" (the row still exists, so no 404), which is
inconsistent with the `404 user have no api Key` branch.

### Solution
Delete the row instead of blanking the hash:

```python
def delete_api_key(session: Session, user: User):
    api = session.get(PublicApi, user.id)
    if not api:
        raise HTTPException(status_code=404, detail="user has no api key")
    try:
        session.delete(api)
        session.commit()
    except Exception:
        session.rollback()
        raise HTTPException(status_code=500, detail="failed to delete api key")
```

Then `get_api_key` only needs `if not api: return ...` (no more `hash_key == ''` check).
If you really want to keep the row, make `hash_key` nullable and set it to `None`
(NULLs don't collide in a unique index).

---

## 2. 🔴 The rate limiter is not reliable

### Problem
```python
if api.last_used_at and (now - api.last_used_at).total_seconds() < 1:
    raise HTTPException(429)
api.last_used_at = now
session.commit()
```

- **Race condition:** read-then-write isn't atomic. N concurrent requests all read
  the same old `last_used_at`, all pass, and all go through. A client sending in
  parallel bypasses the limit entirely.
- **A DB write on every request**, even for read-only endpoints like `/city/all/`.
  Rate limiting adds more load than it saves.
- **Only 1 req/s, hard-coded**, with no burst allowance. A normal client that sends 2
  requests back to back gets a 429.
- **No `Retry-After` header**, so clients don't know how long to wait.
- `last_used_at` is doing two jobs (usage info + rate limiting). That's why
  `create_api_key` has to reset it.

### Solution
Move rate limiting out of the DB:
- Use a real limiter (e.g. `slowapi`, or a Redis `INCR` + `EXPIRE` counter keyed by
  `user_id`), or rate-limit in nginx with `limit_req_zone` keyed on `$http_x_api_key`.
- Allow something like `60/minute` with a small burst instead of `1/second`.
- Return `429` with a `Retry-After` header.
- Keep `last_used_at` only as usage info, and update it at most once per minute
  (only write if `now - last_used_at > 60s`) so not every request writes.

If you keep the DB approach, at least make it atomic with a conditional update:

```python
result = session.exec(
    update(PublicApi)
    .where(PublicApi.user_id == api.user_id)
    .where(or_(PublicApi.last_used_at == None,
               PublicApi.last_used_at < now - timedelta(seconds=1)))
    .values(last_used_at=now)
)
if result.rowcount == 0:
    raise HTTPException(429, headers={"Retry-After": "1"})
```

---

## 3. 🔴 Three router functions share the name `get_api_key`

### Problem
In `routers/users.py` the GET, POST and DELETE handlers are all called
`def get_api_key(...)`. Each one overwrites the previous name in the module.
FastAPI still registers the routes (the decorator runs first), but:
- the OpenAPI operation IDs collide (FastAPI warns `Duplicate Operation ID`), so
  generated clients and `/docs` look wrong;
- the POST and DELETE handlers are misnamed (`get_` for create/delete);
- linters flag it (redefinition of an unused name).

### Solution
Give each handler its own name:

```python
@router.get("/me/api_key")
def get_api_key_status(...): ...

@router.post("/me/api_key")
def create_api_key(...): ...

@router.delete("/me/api_key")
def delete_api_key(...): ...
```

---

## 4. 🟠 `GET /me/api_key` returns the magic string `"exist"`

### Problem
`get_api_key` returns `"exist"` or `""` as `data`. The frontend then does
`setApiKey(res.data)`, so the state that should hold the key holds the word
`"exist"`. This is a stringly-typed boolean: easy to break, and it gives the user
no useful info.

### Solution
Return a proper object:

```python
class ApiKeyStatus(SQLModel):
    exists: bool
    created_at: datetime | None = None
    last_used_at: datetime | None = None
```

The frontend reads `res.data.exists` and can show "created on … / last used …".
Keep `apiKey` state only for the real key returned by POST.

---

## 5. 🟠 A bad cookie blocks a valid API key

### Problem
In `get_current_user_api` the JWT is checked first:

```python
if token:
    ... # invalid / expired token -> 401
elif x_api_key:
    ...
```

If a request carries an expired `access_token` cookie (or any `Authorization` header)
**and** a valid `X-API-Key`, it's rejected with `401 invalid token` and the key is
never checked. That's confusing for API users testing from a browser or a tool that
keeps cookies.

### Solution
Check the explicit API key first (it's the more specific credential), then fall back
to the JWT:

```python
if x_api_key:
    return validate_api_key(session, x_api_key)
if token:
    return decode_user_from_token(session, token)
raise HTTPException(401, detail="missing credentials")
```

---

## 6. 🟠 JWT decoding is copy-pasted three times

### Problem
`get_current_user`, `self_user_with_metadata` and `get_current_user_api` each copy
the same `jwt.decode` + error handling + user lookup. `get_current_user_api` has
already drifted: it doesn't update `last_seen` the way `get_current_user` does. Any
future fix (e.g. token revocation) has to be made in three places.

### Solution
Pull out one helper and reuse it:

```python
def user_from_token(session: Session, token: str, allow_otp_pending=False) -> User:
    ...
```

`get_current_user_api` then becomes a few lines (see #5).

---

## 7. 🟠 The public endpoint `/city/all/` has unbounded / unvalidated pagination

### Problem
`/city/all/` is the only endpoint reachable with an API key, and:
- `limit` has no maximum → `?limit=10000000` dumps the whole table in one request
  (this defeats the rate limiter);
- `offset` / `limit` aren't checked for negatives → `?limit=-1` gives a DB error /
  500 instead of a 422;
- an empty page returns **404 "database is empty"**, so a client paginating past the
  end gets an error instead of an empty list;
- no `total` is returned, so clients can't tell how many pages there are.

### Solution
```python
offset: Annotated[int, Query(ge=0)] = 0,
limit: Annotated[int, Query(ge=1, le=100)] = 10,
```
Return `200` with `[]` for empty pages, and return `{ places, total }` like
`/city/search/` already does.

---

## 8. 🟠 Keys have no prefix / identifier

### Problem
Keys are a bare `secrets.token_urlsafe(64)` (86 random chars). There's no way to
tell what a leaked string is, GitHub secret scanning can't match it, and the UI
can't show "key ending in …".

### Solution
Add a recognisable prefix and store a short hint:

```python
def gen_key():
    return "trn_" + secrets.token_urlsafe(32)   # 32 bytes = 256 bits is plenty
```

Store the last 4 characters (e.g. a `key_hint` column) and show them in the UI.
SHA-256 without a salt is fine here because the key is high-entropy random data.

---

## 9. 🟡 Misleading / unclear error messages

### Problem
- No credentials at all → `401 "Request rejected: invalid token"` (nothing was sent,
  so nothing was invalid).
- Update failure → `500 "reset last_used_at"` (an internal detail, not an error message).
- `"user have no api Key"`, `"Api key not valid"` → grammar and casing aren't consistent.
- `validate_api_key` uses a bare `except:` that also catches `KeyboardInterrupt` /
  `SystemExit`.

### Solution
Use clear, consistent messages: `"missing credentials"`, `"invalid api key"`,
`"user has no api key"`, `"internal error"`. Replace `except:` with
`except Exception:`. For 401s on API-key auth, add the header
`WWW-Authenticate: ApiKey`.

---

## 10. 🟡 Messy migration history

### Problem
- `32e60e3f813b_add_public_api_table.py` is titled "add public_api table" but its
  `upgrade()`/`downgrade()` are just `pass`.
- The reverted `4f2d8a1c9b7e_create_public_api_table` left history confusing.
- `0df8fc49a6d1` creates `public_api` **and** changes `notifications`
  (`reference_id` nullable, drops two indexes). These unrelated changes were picked up
  by autogenerate and are hidden in a migration named "add user relationship to
  public_api". Rolling back the public API also rolls back notification changes.

### Solution
- Delete the empty migration, or rename it so it's clearly a no-op (make sure
  `down_revision` links are fixed if you delete it and it's not applied anywhere yet).
- Move the `notifications` changes into their own migration (or confirm they were
  intended and mention them in the migration message).
- Always read autogenerated migrations before committing them.

---

## 11. 🟡 Model cleanup

### Problem
- `from app.utils.id_generator import generate_id` is imported but not used.
- `from app.models.user import User` at runtime plus a `"User"` string annotation —
  it's one or the other; the direct import risks circular imports as models grow.
- `Relationship()` has no `back_populates`, so `user.api_key` isn't available on the
  other side.

### Solution
Remove the unused import, use `TYPE_CHECKING` for the `User` import, and add
`back_populates` on both sides if you need `user.api_key`.

---

## 12. 🟡 Frontend: error state is a dead end

### Problem
In `PublicApi.tsx`:
- if `GET /me/api_key` fails, the whole section is replaced by `<p>"failed"</p>`
  (literally with the quotes, because they're inside JSX text) with no retry button;
- a failure in generate/delete also switches the whole component to that dead state,
  with no toast explaining why (e.g. 429 or 500);
- there's leftover commented-out code.

### Solution
Keep the UI visible and show the error as a toast:

```tsx
catch (e) {
  showToast(e instanceof Error ? e.message : "failed to generate key", "error")
}
```

For the initial load, show `failed to load the key` plus a "retry" button that
calls `get_key()`. Remove the commented code.

---

## 13. 🟡 Frontend: destructive actions without confirmation

### Problem
- Clicking the trash icon deletes the key straight away and shows no success toast.
- "generate new key" immediately revokes the old one. There's a red warning, but no
  confirmation, so one misclick breaks every integration using the old key.

### Solution
Ask for confirmation before delete/regenerate (a confirm modal, or at least
`window.confirm`), and show `showToast("api key deleted", "success")` afterwards.

---

## 14. 🟡 Frontend: icons used as buttons, clipboard errors not handled

### Problem
- `ClipboardCopy` and `Trash2` are bare SVGs with `onClick`: no keyboard focus, no
  pointer cursor, no `aria-label`. Screen readers and keyboard users can't use them.
- `navigator.clipboard.writeText` throws outside a secure context (http) or when
  permission is denied. The error isn't caught, so the user gets nothing.
- `await res.data` → `res.data` isn't a promise; the `await` does nothing.

### Solution
```tsx
<button type="button" aria-label="Copy API key" onClick={copyToClipboard} className="cursor-pointer">
  <ClipboardCopy className="..." />
</button>
```
Wrap `writeText` in `try/catch` and fall back to selecting the input
(`inputRef.current?.select()`) with a toast "press Ctrl+C to copy". Remove the
useless `await`s.

---

## 15. 🟡 Frontend: typos in user-facing text

### Problem
`"desable"`, `"loose it forever"`, `"coppied"`.

### Solution
`"Generating a new key will disable the old one."`,
`"Copy the API key now — you won't be able to see it again."`,
`"API key copied"`.

---

## 16. 🟡 No documentation for API consumers

### Problem
Nothing tells an external user which header to send (`X-API-Key`), which endpoints
accept a key (only `/city/all/` right now), what the rate limit is, or what the
response format looks like. `docs/` only has `trips/api.md`.

### Solution
Add `docs/public-api.md` with: how to create a key, a `curl` example
(`curl -H "X-API-Key: trn_..." https://<host>/api/city/all/?limit=20`), the list of
endpoints, the rate limit, and the error codes (401 / 429 / 422). Also link it from
the Public API section in the profile settings.

---

## Priority order

1. #1 delete breaks for every user after the first (real production bug)
2. #2 rate limiter can be bypassed and writes to the DB on every request
3. #7 unbounded `limit` on the public endpoint
4. #3 duplicate handler names / operation IDs
5. #5 cookie blocking API key
6. Everything else is cleanup / UX
