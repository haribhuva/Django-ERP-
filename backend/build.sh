#!/usr/bin/env bash
# Exit immediately if a command exits with a non-zero status
set -o errexit

# Unset outer Render VIRTUAL_ENV to avoid uv path conflicts
unset VIRTUAL_ENV

# Load .env file if present
if [ -f ".env" ]; then
    echo "==> Sourcing environment variables from .env..."
    set -a
    # shellcheck disable=SC1091
    source .env
    set +a
fi

echo "==> Ensuring uv is installed..."
if ! command -v uv &> /dev/null; then
    curl -LsSf https://astral.sh/uv/install.sh | sh
    export PATH="$HOME/.local/bin:$PATH"
fi

echo "==> Syncing dependencies with uv..."
uv sync --frozen || uv sync

# Activate virtual environment
if [ -f ".venv/bin/activate" ]; then
    source .venv/bin/activate
elif [ -d ".venv/bin" ]; then
    export PATH="$(pwd)/.venv/bin:$PATH"
elif [ -d ".venv/Scripts" ]; then
    export PATH="$(pwd)/.venv/Scripts:$PATH"
fi

echo "==> Collecting static files..."
uv run python manage.py collectstatic --no-input

echo "==> Running database migrations..."
uv run python manage.py migrate --no-input

echo "==> Seeding default dropdown enums..."
uv run python manage.py seed_enums

echo "==> Bootstrapping admin user if none exists..."
uv run python manage.py init_admin

echo "==> Setup and build complete!"

# If invoked with --build-only flag, exit cleanly without starting server
if [ "$1" = "--build-only" ]; then
    exit 0
fi

PORT="${PORT:-8000}"
echo "==> Starting server via uvicorn on 0.0.0.0:${PORT}..."
exec uv run uvicorn config.asgi:application --host 0.0.0.0 --port "$PORT"
