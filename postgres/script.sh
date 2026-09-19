#!/bin/bash

docker-entrypoint.sh postgres &
PG_PID=$!
# echo "POSTGRES_USER=$POSTGRES_USER" >> .env
# echo "POSTGRES_PASSWORD=$POSTGRES_PASSWORD" >> .env
# echo "POSTGRES_PASSWORD=$POSTGRES_DB" >> .env

until pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB" -h localhost -p 5432 -q; do
  echo "Waiting for Postgres to be ready..."
  sleep 1
done

python3 /script/script.py

wait "$PG_PID"