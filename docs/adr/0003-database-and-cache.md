# ADR 0003: PostgreSQL with Prisma, Redis for cache and realtime

- **Status:** accepted
- **Owner:** M3
- **Date:** 2026-12-16

## Decision

- **PostgreSQL** (PostGIS image) with **Prisma** for schema, migrations and typed queries.
- Money is stored as **integer cents**, never floats.
- Location is stored as plain latitude/longitude first. PostGIS columns can be added
  later with a raw SQL migration if distance queries are needed.
- **Redis** for rule caching, realtime fan-out and background jobs.

## Consequences

One shared `schema.prisma`; every change to it needs review from all three members.
