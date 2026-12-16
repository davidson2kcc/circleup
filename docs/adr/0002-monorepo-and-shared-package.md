# ADR 0002: One monorepo with a shared package

- **Status:** accepted
- **Owner:** M2
- **Date:** 2026-12-16

## Context

Web, mobile and backend must agree on types, error shapes and API clients.

## Decision

One Git repo with pnpm workspaces: `apps/api`, `apps/web`, (later `apps/mobile`) and
`packages/shared` for types and error codes used by all of them.

## Alternatives considered

Separate repos per app: types drift apart and each change needs several pull requests.

## Consequences

One pull request can change backend and clients together. Everyone needs pnpm.
