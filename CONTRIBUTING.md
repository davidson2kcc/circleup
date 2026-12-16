# How the three of us work together

## Ownership

| Member | Modules (folders under `apps/api/src`) |
| ------ | -------------------------------------- |
| M1     | auth, groups, rules, notifications     |
| M2     | location, calls                        |
| M3     | expenses, media, events                |

You only edit files in your own modules. Everything else is shared and changed only by
a pull request that all three review: `apps/api/prisma/schema.prisma`,
`docs/openapi.yaml`, `packages/shared`, `docker-compose.yml`, `docs/conventions.md`.

## Daily routine

```bash
git switch develop && git pull
git switch -c feature/<module>-<task>      # or: git switch feature/<...> && git pull --no-rebase origin develop
# work, test
git add . && git commit -m "Describe the change"
git pull --no-rebase origin develop         # sync before opening a PR
git push -u origin feature/<module>-<task>
```

Open a pull request into `develop`. **Nobody merges their own PR.** The other two review.

## Changing shared files (schema, API contract)

1. Open a small pull request that changes only that file.
2. Tell the others in your chat.
3. Merge it quickly, then everyone pulls `develop` before continuing.

Database migrations: after a schema change is merged, everyone runs
`pnpm --filter @kokom/api db:migrate` so local databases match.

## Never

Commit `.env` or secrets. Push straight to `main` or `develop`. Merge your own PR.
