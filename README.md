# In One Touch — Environmental IoT Dashboard

A full-stack IoT monitoring dashboard. Devices stream environmental readings (temperature, humidity, CO₂, PM2.5) to a REST API; the frontend visualises fleet health, time-series charts, and uptime in real time.

**Live demo:** coming soon — see [DEPLOY.md](DEPLOY.md)

![Light mode monitoring](/assets/light-mode.png)

![Dark mode monitoring](/assets/dark-mode.png)

## Stack

| Layer    | Technology                                         |
| -------- | -------------------------------------------------- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, Recharts |
| Backend  | Node.js, Express 5, TypeScript, Prisma ORM 7       |
| Database | PostgreSQL 16 (local), Neon + Hyperdrive (cloud)   |
| DevOps   | Docker, Docker Compose, Cloudflare Workers         |

## Quick Start (Docker)

Requires Docker Desktop running.

```bash
docker compose up --build
```

Services:

| Service     | URL                       |
| ----------- | ------------------------- |
| Frontend    | http://localhost:3000     |
| Backend API | http://localhost:4000/api |
| PostgreSQL  | localhost:5433            |

The backend runs `prisma migrate deploy` and `prisma db seed` automatically on startup — no manual seeding required.

---

## Local Development

### Prerequisites

- Node.js 22.12+ (24 recommended)
- Docker (for PostgreSQL) or a local PostgreSQL instance

### 1. Install dependencies

```bash
npm install
```

### 2. Start PostgreSQL

```bash
docker compose up postgres -d
```

### 3. Configure environment

```bash
# backend/.env
PORT=4000
CORS_ORIGIN=http://localhost:5174
DATABASE_URL=postgresql://postgres:postgres@localhost:5433/in_one_touch?schema=public
```

```bash
# frontend/.env
VITE_API_BASE_URL=http://localhost:4000/api
```

Production builds use `frontend/.env.production` (committed), which sets `VITE_API_BASE_URL=/api`: in production the API is served from the same origin as the frontend. Local and production API URLs are handled automatically via Vite's env file precedence.

### 4. Run migrations and seed

```bash
cd backend
npx prisma migrate dev --name init
npx prisma db seed
```

### 5. Start the servers

```bash
# terminal 1
npm run dev:backend

# terminal 2
npm run dev:frontend
```

`dev:backend`, `build` and `test` generate the Prisma client first (Prisma 7 does not generate it on install).

---

## API Reference

`GET /api/health` returns `{"status":"ok", ...}` (also available as `/health`).

### `GET /api/devices`

Returns all registered devices.

```bash
curl http://localhost:4000/api/devices
```

```json
[
  {
    "id": 1,
    "code": "AX-001",
    "name": "Atrium Climate Node",
    "location": "Main Atrium",
    "status": "healthy",
    "battery": 92,
    "createdAt": "2026-04-15T09:00:00.000Z"
  }
]
```

### `POST /api/devices`

Register a new device.

```bash
curl -X POST http://localhost:4000/api/devices \
  -H "Content-Type: application/json" \
  -d '{"name": "Roof Sensor", "location": "Rooftop", "status": "healthy"}'
```

```json
{
  "id": 11,
  "code": "AX-011",
  "name": "Roof Sensor",
  "location": "Rooftop",
  "status": "healthy",
  "battery": 100,
  "createdAt": "2026-04-22T14:00:00.000Z"
}
```

### `POST /api/devices/:id/data`

Push a reading from a device.

```bash
curl -X POST http://localhost:4000/api/devices/1/data \
  -H "Content-Type: application/json" \
  -d '{"timestamp": "2026-04-22T14:00:00.000Z", "value": 22.4, "metricType": "temperature"}'
```

Valid `metricType` values: `temperature`, `humidity`, `co2`, `pm25`

```json
{
  "id": 2029,
  "deviceId": 1,
  "timestamp": "2026-04-22T14:00:00.000Z",
  "value": 22.4,
  "metricType": "temperature"
}
```

### `GET /api/devices/:id/data`

Fetch readings for a device, with optional time range filtering.

```bash
curl "http://localhost:4000/api/devices/1/data?from=2026-04-21T00:00:00Z&to=2026-04-22T00:00:00Z"
```

```json
[
  {
    "id": 1,
    "deviceId": 1,
    "timestamp": "2026-04-21T00:00:00.000Z",
    "value": 21.3,
    "metricType": "temperature"
  }
]
```

---

## Tests

```bash
cd backend && npm test
```

Covers all four device endpoints (list, create, add reading, query readings) with status codes, response shape, edge cases (404 for unknown device, 400 for invalid input), and time-range filter verification. Tests mock Prisma so no database is required.

```bash
cd backend && npm run test:integration
```

Integration tests run against a real PostgreSQL database. They require postgres to be running (e.g. `docker compose up postgres -d`) and create a separate `in_one_touch_test` database. Override the connection string with `TEST_DATABASE_URL` if needed.

---

## Data Flow

![Sequence diagram](assets/diagram.png)

```
Browser (React)
      │
      │  GET /api/devices
      │  GET /api/devices/:id/data?from=&to=
      │  POST /api/devices
      │  POST /api/devices/:id/data
      ▼
Express API (Node.js + TypeScript)
      │  validates request body (middleware/validators.ts)
      │  calls service layer
      ▼
DeviceService (Prisma ORM)
      │  prisma.device.findMany()
      │  prisma.deviceReading.findMany({ where: { timestamp: { gte, lte } } })
      │  prisma.device.create()
      │  prisma.deviceReading.create()
      ▼
PostgreSQL 16
      │  devices table  (id, code, name, location, status, battery, createdAt)
      │  device_readings table  (id, deviceId, timestamp, value, metricType)
      │  B-tree index on device_readings.timestamp → fast range queries
```

---

## Summary

### Methodology

The project was built incrementally: schema and API first, then database connection, then frontend integration, then tests. Each layer was verified before building the next so bugs were caught close to their source.

The frontend was designed before API integration was complete, using mock data that matched the exact shape of the real API — this meant swapping in real Axios calls required no component changes.

### Design Decisions

**PostgreSQL over MongoDB** — IoT readings have a natural relational structure (one device, many readings). Time-range queries on an indexed `timestamp` column are efficient and predictable. PostgreSQL's ACID guarantees matter when readings from multiple devices are written concurrently.

**Prisma ORM** — Type-safe queries catch schema mismatches at compile time, not at runtime. Migrations are version-controlled alongside the code. The generated client eliminates an entire class of SQL injection risk.

**Schema extensions beyond the spec** — The spec defines `devices(id, name, created_at)` and `readings(device_id, timestamp, value)`. Real IoT sensors report multiple metric types (temperature, humidity, CO₂, PM2.5) from a single device simultaneously — a bare `value` column cannot represent that. `metricType`, `location`, `status`, and `battery` were added to make the product realistic, not to pad the schema.

**Layered backend architecture** — Routes → Controllers → Services → Prisma. Each layer has a single responsibility. Controllers handle HTTP concerns (status codes, request parsing); services handle business logic and database access. This makes unit testing straightforward and the codebase navigable.

**Self-fetching device detail panel** — The device detail component owns its own data fetching, keyed on `device.id` and the selected time range. This avoids prop-drilling readings through the page and means the panel re-fetches automatically when the user changes the range.

### Challenges

**Port conflicts in development** — The local PostgreSQL instance occupied port 5432, requiring the Docker container to be remapped to 5433. Vite's default port (5173) conflicted with other running processes, so it was pinned to 5174 with `strictPort: true` to prevent silent fallback to unexpected ports.

**Prisma in Docker** — The Prisma client must be generated inside the container (not just installed from node_modules) because it includes platform-specific native binaries. Adding `RUN npx prisma generate` to the Dockerfile and `npx prisma migrate deploy` to the startup command resolved this.

**Dead code breaking production builds** — `ts-node-dev` only transpiles files it actually imports, so an unused `store.ts` with stale types compiled fine locally. `tsc` compiles everything in `src/`, surfacing the type error only during the Docker build. Deleting the unused file was the right fix.

---

## Deployment

The app is set up to run on Cloudflare's free plan as **one Worker**:

- The Worker serves the React build as static assets, with a single-page-app fallback.
- Requests to `/api/*` run the same Express app (`backend/src/worker.ts`) through Cloudflare's Node.js compatibility.
- PostgreSQL runs on Neon and is reached through Cloudflare Hyperdrive. Prisma 7 connects with the `pg` driver adapter.

Configuration lives in [`wrangler.jsonc`](wrangler.jsonc). Setup, dashboard settings and local `wrangler dev` are covered in **[DEPLOY.md](DEPLOY.md)**.

---

## Project Structure

```
.
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma      # Device + DeviceReading models
│   │   └── seed.ts            # 10 devices · 7 days of readings
│   ├── prisma.config.ts       # Prisma CLI config (DATABASE_URL, seed)
│   ├── src/
│   │   ├── server.ts          # Node.js entry
│   │   ├── worker.ts          # Cloudflare Worker entry
│   │   ├── controllers/       # Route handlers
│   │   ├── services/          # Business logic (Prisma queries)
│   │   ├── middleware/        # Validation, error handling
│   │   └── tests/             # Jest + Supertest integration tests
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── pages/             # Overview, Devices, Alerts, Register
│   │   ├── components/        # FleetCard, SparkLine, UptimeHeatmap, …
│   │   └── services/api.ts    # Axios API client
│   └── Dockerfile
├── docker-compose.yml
├── wrangler.jsonc             # Cloudflare Worker config
└── DEPLOY.md                  # Cloudflare deployment guide
```
