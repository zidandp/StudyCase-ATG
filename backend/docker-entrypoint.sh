#!/bin/sh
set -e

if [ ! -f /app/.env ]; then
  cp /app/.env.example /app/.env
fi

mkdir -p /app/database/sqlite
if [ ! -f /app/database/sqlite/database.sqlite ]; then
  touch /app/database/sqlite/database.sqlite
fi

export DB_CONNECTION=sqlite
export DB_DATABASE=/app/database/sqlite/database.sqlite

if ! grep -q "^APP_KEY=base64:" /app/.env; then
  php artisan key:generate --force
fi

php artisan migrate --force

PRODUCT_COUNT=$(php artisan tinker --execute="echo \App\Models\Product::count();" 2>/dev/null | tr -dc '0-9')
if [ -z "$PRODUCT_COUNT" ] || [ "$PRODUCT_COUNT" = "0" ]; then
  php artisan db:seed --force
fi

exec php artisan serve --host=0.0.0.0 --port=8000
