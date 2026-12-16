# Conventions (agree once, follow always)

## Naming

- Files and folders: `kebab-case` (`group-invites.ts`). React components: `PascalCase`.
- Variables and functions: `camelCase`. Types and classes: `PascalCase`. Constants: `UPPER_SNAKE`.
- Database tables: plural `snake_case` (mapped in `schema.prisma` with `@@map`).
- API paths: plural nouns, lowercase (`/groups/{groupId}/expenses`).
- Branches: `feature/<module>-<task>`, for example `feature/groups-invites`.
- Commits: short, present tense: `Add signup age check`.

## Errors

Every error response has this shape (type in `packages/shared/src/errors.ts`):

```json
{ "error": { "code": "RULE_VIOLATION", "message": "Group is full", "requestId": "abc123" } }
```

Codes: VALIDATION_FAILED 400, UNAUTHORIZED 401, FORBIDDEN 403, NOT_FOUND 404,
CONFLICT 409, RULE_VIOLATION 422, FEATURE_DISABLED 403, RATE_LIMITED 429, INTERNAL 500.

## Logging

- JSON logs with `requestId`, `userId` (if known), `module`, `message`.
- Never log passwords, tokens, OTP codes or full location history.

## Money and time

- Money is integer cents. Times are UTC ISO strings.

## Server-side rules

Age, group size, feature toggles and quotas are enforced by the backend. The app may
also check them, only to show friendly messages.
