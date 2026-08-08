# Development

## Run the project

Start the complete development environment with:

```bash
docker compose up --build --watch
```

This starts:

* PostgreSQL
* FastAPI backend
* React/Vite frontend
* Nginx reverse proxy

## Local URLs

The project uses Nginx to separate the frontend, backend API, and uploaded files using different subdomains.

| Service        | URL                                     |
| -------------- | --------------------------------------- |
| Frontend       | https://app.localhost:8443/             |
| API Root       | https://api.localhost:8443/             |
| Swagger UI     | https://api.localhost:8443/docs         |
| ReDoc          | https://api.localhost:8443/redoc        |
| OpenAPI JSON   | https://api.localhost:8443/openapi.json |
| Uploaded Files | https://uploads.localhost:8443/         |

### HTTP URLs

HTTP requests are redirected to HTTPS:

| Service        | HTTP URL                       |
| -------------- | ------------------------------ |
| Frontend       | http://app.localhost:8080/     |
| API            | http://api.localhost:8080/     |
| Uploaded Files | http://uploads.localhost:8080/ |

> The HTTPS URLs may show a browser certificate warning because the project uses a local/self-signed SSL certificate for development.

## Nginx routing

Nginx acts as the reverse proxy and routes requests based on the hostname.

```text
Browser
   │
   │ HTTPS :8443
   ▼
 Nginx
   │
   ├── app.localhost
   │       └── frontend:5173
   │
   ├── api.localhost
   │       └── backend:8000
   │
   └── uploads.localhost
           └── /var/www/uploads/
```

### Frontend

```text
https://app.localhost:8443/
```

Nginx forwards requests to:

```text
frontend:5173
```

### Backend

```text
https://api.localhost:8443/
```

Nginx forwards requests to:

```text
backend:8000
```

The FastAPI backend is not exposed directly to the host. Requests go through Nginx.

### Uploaded files

```text
https://uploads.localhost:8443/
```

Nginx serves files from the shared `uploads_data` Docker volume.

The backend mounts the volume at:

```text
/app/uploads
```

while Nginx mounts the same volume read-only at:

```text
/var/www/uploads
```

## What happens when you run it

Running:

```bash
docker compose up --build --watch
```

will:

* Build the Docker images if needed.
* Start PostgreSQL.
* Wait until PostgreSQL is healthy.
* Run the Alembic database migrations.
* Start the FastAPI backend.
* Start the React/Vite frontend.
* Start Nginx.
* Configure Nginx as the reverse proxy.
* Watch the backend source code and synchronize changes into the backend container.
* Watch the frontend source code and synchronize changes into the frontend container.
* Rebuild the affected container when files such as `package.json` or `pyproject.toml` change.

## Reset the database

To completely remove the PostgreSQL database volume:

```bash
docker compose down -v
```

Then start everything again:

```bash
docker compose up --build --watch
```

> `docker compose down -v` deletes the PostgreSQL Docker volume, so all data stored in that volume will be removed.

## Check the PostgreSQL database

After starting the project:

```bash
docker compose up --build --watch
```

You can open a PostgreSQL shell directly inside the database container:

```bash
docker compose exec postgres sh
```

Then connect to PostgreSQL using the credentials configured by Docker:

```bash
psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"
```

If you're already using the default values from your `.env`, you can also use:

```bash
psql -U postgres -d transcendence
```

### List databases

Inside `psql`:

```sql
\l
```

### List tables

```sql
\dt
```

### Describe a table

```sql
\d tablename
```

### List all columns and additional table information

```sql
\d+ tablename
```

### View table rows

Use standard SQL commands:

```sql
SELECT * FROM users;
```

You can also limit the number of rows:

```sql
SELECT * FROM users LIMIT 10;
```

### Exit PostgreSQL

```sql
\q
```

Then exit the container:

```bash
exit
```

## Apply database migrations

After pulling changes that contain database model or migration updates, run:

```bash
docker compose exec backend /app/.venv/bin/alembic upgrade head
```

This applies all pending Alembic migrations to the PostgreSQL database.

You can check the current migration version with:

```bash
docker compose exec backend /app/.venv/bin/alembic current
```

And view migration history with:

```bash
docker compose exec backend /app/.venv/bin/alembic history
```
