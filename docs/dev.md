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


## check postgress database

### after running dokcer compose
do 
```bash
docker exec -it postgress-container-id bash
```
### and then run 

```bash
psql -h postgres -U postgres -d transcendence
```
### and enter the password ${DB_PASS}

to list the db we have 

```bash
\l
```

### to list the tables we have 

```bash
\dt
```

### to describe a table 

```bash
\d tablename
```

or  to list all columns
```bash
\d+ tablename
```

### to view rows and stuff we use the simple sql commands 

```sql
select * FROM users;
```

### always run if there is any update in db after pull 
```
docker compose exec backend /app/.venv/bin/alembic upgrade head
```