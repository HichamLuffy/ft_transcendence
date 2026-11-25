
FROM python:3.12-slim AS builder

# Install uv.
COPY --from=ghcr.io/astral-sh/uv:0.8 /uv /uvx /bin/

WORKDIR /app
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev

COPY app ./app
COPY templates ./templates
COPY alembic ./alembic
COPY alembic.ini ./alembic.ini
COPY dataset ./dataset

RUN mkdir /app/uploads

FROM python:3.12-slim

WORKDIR /app

COPY --from=builder /app /app

RUN useradd -m appuser && chown -R appuser /app/uploads
USER appuser

EXPOSE 8000

ENV PATH="/app/.venv/bin:$PATH"
ENV PYTHONUNBUFFERED=1

# Run the application.
CMD ["fastapi", "run", "app/main.py", "--port", "8000", "--host", "0.0.0.0"]