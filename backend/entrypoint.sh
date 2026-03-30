#!/bin/sh
set -e

echo "Running database migrations..."
npx prisma migrate deploy

echo "Seeding database..."
npx tsx src/db/seed.ts

echo "Starting backend..."
exec npx tsx src/index.ts
