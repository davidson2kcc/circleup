# Engineering conventions

## Names and contracts

- Database tables and columns use plural table names and `snake_case`. Use UUIDs for identifiers, UTC `timestamptz` for instants, and `date` for birthdays. Name units explicitly, as in `amount_cents` and `size_bytes`.
- TypeScript uses `PascalCase` for components and types and `camelCase` for variables, functions, rule keys and JSON properties. Keep file names consistent with their domain workspace.
- REST uses plural resource names under `/api/v1`, with stable lower-camel-case OpenAPI operation IDs. Preserve established Sprint 0 paths such as `/api/v1/media`. Publish timestamp strings in ISO 8601 and make units explicit, as in `expiresInSeconds`.

## Errors and logs

Return RFC 9457 problem details using `application/problem+json`. Include `type`, `title`, `status`, a stable `UPPER_SNAKE_CASE` `code`, and `requestId`. The HTTP status and the payload status must agree. The client uses `code` to choose user-facing copy and can report `requestId` for support. Use `401` for missing or invalid credentials, `403` for authenticated policy denials, `404` for missing resources or when disclosing existence would cross an access boundary, and `409` for conflicts with current state. Use `501` for a registered Sprint 0 endpoint whose required controls are still under development. [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html)

Write one JSON record per event with an ISO timestamp, severity, namespaced event name, and request ID where applicable. Request completion includes HTTP method, status, and elapsed milliseconds. Use server-generated request IDs and return them as `X-Request-Id`. Keep credentials, invitation links, signed URLs, request bodies, raw paths and query strings, exact coordinates, birthdays, and contact information out of logs. Store privileged rule and moderation changes in a separate audit record with the actor, action, target, scope and time. [OWASP Logging](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)

## Formatting and dependencies

Use the root ESLint and Prettier configurations. Run `npm run lint` and `npm run format:check`. The formatter checks changed files, and CI compares the branch against the PR base. Run `npm run format:write` to format local changes. Commit `package-lock.json` with dependency changes and call them out in the PR. Local settings belong in ignored env files. Keep placeholders and local container defaults in `.env.example`.

Update the Expo, Expo Asset and React Native overrides together when changing the mobile SDK. They keep npm from selecting another native runtime through an Expo peer dependency. The root Expo dependency gives the shared Babel preset access to the same SDK as the mobile workspace. [Expo monorepo dependencies](https://docs.expo.dev/guides/monorepos/#duplicate-native-packages-within-monorepos)
