# Kokom — Group-First Social Application Backend

Kokom is a group-first social platform built on a **Node.js + TypeScript + Express.js** microservices architecture backed by **PostgreSQL**, **Redis**, and **RabbitMQ**.

---

## Architecture Overview

```text
Frontend (Web / Mobile / Admin Portal)
                 |
                 v
           API Gateway (Port 3000)
                 |
                 v
      Individual Microservices
       /         |          \
      v          v           v
   Redis     RabbitMQ    PostgreSQL
  (Cache/   (Async Bus)  (Per-Service
  RateLimit)              Schemas)
```

### Core Technology Stack

- **Runtime & Language:** Node.js + TypeScript (`NodeNext` ESM, strict mode)
- **Web Framework:** Express.js
- **Database:** PostgreSQL 17 (single container in local dev with strict per-service schema ownership)
- **Cache & Rate Limiting:** Redis 7 (authenticated)
- **Message Broker:** RabbitMQ 4 with Management UI (durable queues, retries, dead-letter queues)
- **Validation & Logging:** Zod + Pino (with correlation ID propagation)
- **API Docs:** OpenAPI 3.0 + Swagger UI (`/api/docs`, `/api/v1/openapi.json`)
- **Testing:** Vitest + Supertest
- **Orchestration:** Docker & Docker Compose (`kokom-network` bridge network)

### Repository Layout

```text
kokum/
├── apps/                       # Frontend clients (web, mobile, admin-portal)
├── backend/
│   ├── api-gateway/            # Centralized REST gateway (/api/v1, /health, /ready, /metrics)
│   ├── packages/               # Shared workspace packages
│   │   ├── shared-types/       # Common API, health, and event contracts
│   │   ├── logger/             # Pino structured logger + correlation AsyncLocalStorage
│   │   ├── validation/         # Zod env & Express request validation middleware
│   │   ├── observability/      # Correlation IDs, request logs, /health, /ready, /metrics
│   │   ├── redis/              # Authenticated Redis client, caching, rate limiting
│   │   └── messaging/          # RabbitMQ client with durable topology, retries & DLQ
│   └── services/               # Domain microservices (auth, user, group, location, etc.)
├── infrastructure/
│   ├── database/init/          # PostgreSQL per-service schema ownership SQL
│   ├── scripts/                # PowerShell helper scripts (init-db-schemas, new-service)
│   └── templates/              # Reusable microservice foundation template
├── docs/                       # Architecture, API, database, and deployment docs
├── tests/                      # Integration, E2E, and load tests
├── docker-compose.yml          # PostgreSQL, Redis, RabbitMQ local infrastructure
├── .env.example                # Safe placeholder environment variables
└── package.json                # npm workspaces root configuration
```

---

## Prerequisites

- **Windows 11** (64-bit) with hardware virtualization enabled in BIOS/UEFI
- **Docker Desktop** (Engine 29+ / Compose v5+)
- **Node.js 22+** (LTS or current) and **npm 10+**

> **Windows PowerShell Note:** If `npm` fails with *"running scripts is disabled on this system (`npm.ps1`)"*, either use `npm.cmd` (for example `npm.cmd install`, `npm.cmd run build`) or enable local scripts for your user:
> ```powershell
> Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
> ```

---

## Windows, WSL 2, and Docker Desktop Setup

### 1. Docker Desktop Context & Engine Notes

Kokom requires Linux containers. Depending on your Windows setup, Docker Desktop runs using either:
1. **WSL 2 backend (Recommended when Virtual Machine Platform is enabled)**
2. **Docker VMM (`docker-vmm`) backend** when WSL 2 is not yet enabled

If `docker compose up -d` or `docker run --rm hello-world` hangs with containers stuck in `Created` state on the `desktop-linux` context (a known `docker-vmm` host `apiproxy` / `grpcfuse vsock:4099` hang), switch to the direct VM engine context:

```powershell
docker context create kokom-local --docker "host=npipe:////./pipe/docker_engine_linux"
docker context use kokom-local
```

Verify container execution works:

```powershell
docker run --rm hello-world
docker run --rm alpine:latest echo "Docker execution works"
```

### 2. Recommended Memory Allocation

On a **14–16 GB RAM** Windows host, configure Docker Desktop memory to **4096 MB (4 GB)** in **Docker Desktop → Settings → Resources → Memory** (avoid allocating 8 GB+, which causes Windows host memory pressure).

### 3. Enabling WSL 2 (Optional / Recommended for Host Bind Mounts)

If `wsl --status` reports that *Virtual Machine Platform* is not enabled, run the following in an **Administrator PowerShell**, reboot Windows, and then enable **Use the WSL 2 based engine** in Docker Desktop Settings:

```powershell
wsl --install --no-distribution
```

---

## Environment Variable Setup

1. Copy `.env.example` to `.env`:
   ```powershell
   Copy-Item .env.example .env
   ```
2. Update all `CHANGE_ME_*` passwords in `.env` with strong local development secrets.
3. Never commit `.env` to Git (it is ignored via `.gitignore`).

---

## Managing Infrastructure (PostgreSQL, Redis, RabbitMQ)

All infrastructure ports are bound strictly to `127.0.0.1` (localhost-only):

| Service    | Container        | Localhost Endpoint        | Docker Internal Address |
| ---------- | ---------------- | ------------------------- | ----------------------- |
| PostgreSQL | `kokom-postgres` | `localhost:5432`          | `postgres:5432`         |
| Redis      | `kokom-redis`    | `localhost:6379`          | `redis:6379`            |
| RabbitMQ   | `kokom-rabbitmq` | `localhost:5672`          | `rabbitmq:5672`         |
| RabbitMQ UI| `kokom-rabbitmq` | `http://localhost:15672`  | `rabbitmq:15672`        |

### Start Infrastructure (All or Sequentially)

Recommended sequential startup with health checks:

```powershell
docker compose up -d postgres
docker compose ps
docker compose up -d redis
docker compose ps
docker compose up -d rabbitmq
docker compose ps
```

Or start all services together:

```powershell
docker compose up -d
```

### Initialize PostgreSQL Service Schemas

Apply the per-service schemas (`auth`, `users`, `groups`, `location`, `media`, `expenses`, `events`, `notifications`, `calls`):

```powershell
.\infrastructure\scripts\init-db-schemas.ps1
```

### Verify Infrastructure Connectivity

```powershell
# PostgreSQL
docker exec kokom-postgres pg_isready -U kokom_user -d kokom

# Redis (uses REDISCLI_AUTH inside container)
docker exec kokom-redis redis-cli ping

# RabbitMQ
docker exec kokom-rabbitmq rabbitmq-diagnostics -q ping
```

### Common Docker Compose Commands

```powershell
# Check status and health of all containers
docker compose ps

# Follow logs for all services (or add a service name like `postgres`)
docker compose logs -f

# Stop running infrastructure containers without removing them or volumes
docker compose stop

# Start previously stopped containers
docker compose start
```

### Restarting an Individual Infrastructure Service

```powershell
# Restart a single service cleanly
docker compose restart postgres
docker compose restart redis
docker compose restart rabbitmq

# Or recreate a single service after config changes without touching dependencies or volumes
docker compose up -d --no-deps --force-recreate redis
```

> **Data Safety Warning:** Never run `docker compose down -v` or `docker system prune --volumes` unless you intentionally want to permanently erase local PostgreSQL, Redis, and RabbitMQ data.

---

## Backend Development

### Install Dependencies & Build

```powershell
npm.cmd install
npm.cmd run build
```

### Start the API Gateway

```powershell
npm.cmd run dev:gateway
```

Once running on `http://localhost:3000`:

- `GET /health` — Liveness probe
- `GET /ready` — Dependency readiness probe (checks PostgreSQL, Redis, and RabbitMQ)
- `GET /api/v1` — API version info and registered microservice routes
- `GET /api/v1/openapi.json` — OpenAPI 3.0 specification
- `GET /api/docs` — Interactive Swagger UI
- `GET /metrics` — In-process HTTP & memory metrics

### Run Tests & Typechecking

```powershell
npm.cmd test
npm.cmd run typecheck
```

### Scaffold a New Microservice from Template

Use the reusable template in `infrastructure/templates/microservice-template`:

```powershell
.\infrastructure\scripts\new-service.ps1 -ServiceName auth-service -Port 3001 -Schema auth
npm.cmd install
npm.cmd run build
```

---

## Troubleshooting

### Containers Stay in `Created` State (`docker ps -a`)
1. Check active context with `docker context ls`.
2. If `desktop-linux` hangs while `docker_engine_linux` works, switch to `kokom-local` (`npipe:////./pipe/docker_engine_linux`).
3. Verify Docker Desktop has enough free host RAM (4096 MB recommended on a 14–16 GB host).

### `GET /ready` Returns `503 degraded`
1. Run `docker compose ps` to confirm `kokom-postgres`, `kokom-redis`, and `kokom-rabbitmq` are all `(healthy)`.
2. Check `.env` passwords match the credentials used when the Docker volumes were first initialized.
3. If you changed credentials after volumes were created, update the password inside the container (e.g. `ALTER USER ...` in Postgres) rather than deleting volumes if you need to preserve data.

### Port Already in Use (`5432`, `6379`, `5672`, `15672`, `3000`)
Check which Windows process holds the port:

```powershell
Get-NetTCPConnection -LocalPort 5432,6379,5672,15672,3000 -ErrorAction SilentlyContinue | Format-Table LocalAddress,LocalPort,OwningProcess
```
# kokom
