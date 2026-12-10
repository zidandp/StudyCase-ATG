#!/bin/sh
set -e

if [ ! -f /app/.env ]; then
  cp /app/.env.example /app/.env
fi

DB_CONN="${DB_CONNECTION:-sqlite}"
if [ "$DB_CONN" = "sqlite" ]; then
  mkdir -p /app/database/sqlite
  if [ -z "$DB_DATABASE" ]; then
    export DB_DATABASE=/app/database/sqlite/database.sqlite
  fi
  if [ ! -f "$DB_DATABASE" ]; then
    touch "$DB_DATABASE"
  fi
fi

if [ -z "$APP_KEY" ] && ! grep -q "^APP_KEY=base64:" /app/.env; then
  php artisan key:generate --force
fi

php artisan migrate --force
php artisan db:seed --force

exec php artisan serve --no-reload --host=0.0.0.0 --port="${PORT:-8000}"
