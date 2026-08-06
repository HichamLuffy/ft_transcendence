# Development

## Run the project

```bash
docker compose up --build --watch
```

## Local URLs

| Service      | URL                                |
| ------------ | ---------------------------------- |
| API Root     | http://localhost:8000/             |
| Swagger UI   | http://localhost:8000/docs         |
| ReDoc        | http://localhost:8000/redoc        |
| OpenAPI JSON | http://localhost:8000/openapi.json |
| Nginx        | http://localhost:8080/             |

## What happens when you run it

* Builds the Docker images (if needed).
* Starts PostgreSQL.
* Waits until the database is healthy.
* Starts the FastAPI backend.
* Starts Nginx.
* Watches the backend source code and automatically reloads changes.

## Reset the database

```bash
docker compose down -v
```

Then start everything again:

```bash
docker compose up --build --watch
```
