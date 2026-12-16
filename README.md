# Kokom

Group app: members, shared expenses, events, live location, photos and calls.

## Start here

1. Read `CONTRIBUTING.md` (how we work together).
2. Read `docs/conventions.md` (naming, errors, logging).
3. Setup:
   ```bash
   pnpm install
   pnpm setup:env              # creates apps/api/.env from .env.example
   docker compose up -d        # PostgreSQL, Redis, MinIO
   pnpm --filter @kokom/api db:migrate   # creates the tables
   ```

## Repo map

```
apps/api/src/<module>/   backend modules (one owner each)
apps/api/prisma/         database schema (shared, reviewed by all)
apps/web/                web app and admin portal (frontend phase). Mobile comes later.
packages/shared/         types and error codes used by every app
docs/                    API contract, decision records, threat model, conventions
```
