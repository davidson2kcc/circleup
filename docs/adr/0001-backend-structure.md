# ADR 0001: Backend as modules (modular monolith first)

- **Status:** proposed (confirm with the mentor; see "Open question")
- **Owner:** M1
- **Date:** 2026-12-16

## Context

Three beginners, under two months. The reference plan uses one API with one module per
domain: auth, groups, rules, notifications, location, calls, expenses, media, events.
The class whiteboard shows separate services behind a gateway (Identity, Resource,
Service, Events) talking over gRPC.

## Decision

Start with **one backend app, one folder per module** (`apps/api/src/<module>`). Modules
talk only through their public functions, never by reading each other's tables directly.
That keeps each module ready to become its own service later.

## Open question

If the mentor requires the whiteboard architecture, each module folder becomes a service
and the function calls between modules become gRPC calls. Decide this in week 1.

## Alternatives considered

Separate services from day one: more Docker, networking and gRPC to learn before any
feature works.

## Consequences

Simpler to run and debug. One deployable app. Splitting later costs some refactoring.
