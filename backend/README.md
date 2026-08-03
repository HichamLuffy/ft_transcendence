# Backend API

This backend is a FastAPI application using SQLModel and Alembic for database models and migrations. It is designed to work with PostgreSQL and includes Docker support for local development.

## Project structure

- `app/` - Main application package.
  - `main.py` - FastAPI entrypoint. Creates the app and includes the user router.
  - `models.py` - SQLModel database models and API schemas.
  - `dependencies.py` - Shared FastAPI dependencies such as the database session dependency.
  - `routers/` - API route definitions. Current endpoints are grouped under the users router.
  - `services/` - Business logic and database operations used by the routers.
  - `core/` - Core configuration and security helpers.
    - `config.py` - Environment-based configuration values.
    - `security.py` - Password hashing and related security utilities.
  - `database/` - Database connection setup.
  - `utils/` - Small helper utilities.
- `alembic/` - Alembic migration environment and migration scripts.
  - `versions/` - Individual migration files.
- `alembic.ini` - Alembic configuration file.
- `pyproject.toml` - Python dependencies and project metadata.
- `docker-compose.yml` - Local PostgreSQL and Adminer services.

## Local development setup

1. Start the database container:

   ```bash
   docker compose up -d postgres
   ```

2. Move into the backend folder:

   ```bash
   cd backend
   ```

3. Create and activate a virtual environment:

   ```bash
   python3 -m venv .venv
   source .venv/bin/activate
   ```

4. Install dependencies:

   ```bash
   pip install -e .
   ```

5. Set the database URL (optional if you use the default local PostgreSQL settings):

   ```bash
   export DATABASE_URL=postgresql+psycopg://postgres:postgres@localhost:5432/app_db
   ```

6. Start the API:

   ```bash
   uvicorn app.main:app --reload
   ```

## Database migrations with Alembic

The project already includes Alembic configuration. Use Alembic whenever you change the SQLModel definitions in `app/models.py`.

### 1. Create a new migration

After changing a model or adding a new table, generate a migration:

```bash
alembic revision --autogenerate -m "describe your change"
```

This creates a new migration file in `alembic/versions/`.

### 2. Apply migrations to the database

```bash
alembic upgrade head
```

### 3. Check current migration state

```bash
alembic current
```

### 4. View migration history

```bash
alembic history
```

### 5. Roll back a migration

```bash
alembic downgrade -1
```

## Notes

- The app currently creates tables automatically on startup using SQLModel metadata. For a more reliable workflow, especially in shared or production environments, use Alembic migrations as the source of truth.
- If your database is running in Docker, make sure the container is up before running Alembic commands.
- If you change the database URL, update `DATABASE_URL` in your shell or environment before migrating.
