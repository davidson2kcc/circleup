# CircleUp architecture

The TypeScript monorepo is organized by domain. Each slice owns its API, member web, mobile, and tests. The admin portal owns the rules editor and moderation UI.

| Layer          | Sprint 0 scaffold                                                 | Target for feature delivery                        |
| -------------- | ----------------------------------------------------------------- | -------------------------------------------------- |
| API            | Express routes at `/api/v1` in `apps/api`                         | Standalone NestJS service with a module per domain |
| Web and admin  | React and Vite in `apps/web` and `apps/admin`                     | Next.js App Router                                 |
| Mobile         | React Native and Expo in `apps/mobile`                            | React Native and Expo                              |
| Contracts      | `openapi/circleup.json`, `packages/api-client`, `packages/shared` | Same OpenAPI contract and shared packages          |
| Infrastructure | PostgreSQL/PostGIS, Redis, local S3 and LiveKit in Compose        | PostgreSQL/PostGIS, Redis, Amazon S3 and LiveKit   |

[Application ADR](adr/0002-application-stack.md) · [Infrastructure ADR](adr/0003-data-and-realtime.md)

## Schema and ownership

| Scope                    | Tables                                              | Owner    |
| ------------------------ | --------------------------------------------------- | -------- |
| Identity and groups      | `users`, `groups`, `group_members`, `group_invites` | Member 1 |
| Rules and moderation     | `platform_rules`, `reports`                         | Member 1 |
| Location and calls       | `locations`, `calls`                                | Member 2 |
| Expenses and settlements | `expenses`, `expense_splits`, `expense_settlements` | Member 3 |
| Media and events         | `media_items`, `events`, `event_rsvps`              | Member 3 |

The migration runner serializes changes and records applied versions in `schema_migrations`. The default global rule seed leaves existing settings intact. Append a migration and register it in `database/migrate.psql` when the schema changes.

API handlers will enforce membership, role and rules on authenticated reads and writes. Apply overrides from global to region to organization. For group joins, lock the group while checking age, capacity and remaining invitation uses. For expenses, write the total and splits together and verify the sum of splits equals the original amount. Use the rule engine and the database together to guard actions that compete for group capacity, upload quota or the active call slot. For location, read only active records with a future expiry, clear stopped locations and purge expired records.

## API contract

The contract records public diagnostics as `available`, registered route stubs as `scaffold` and future integration points as `planned` using `x-circleup-status`. The scaffold rejects missing credentials with `401` and refuses to process credentials or authorize feature access with `501` until those controls are implemented. A feature PR should update the contract, generated types and the relevant operation status together.

Web and mobile create their API clients in `apps/web/src/api.ts` and `apps/mobile/src/api.ts`. Both call the same fetch client generated from the OpenAPI schema. Run `npm run api:generate` after editing the contract. Run `npm run api:check` to detect a stale generated file.
