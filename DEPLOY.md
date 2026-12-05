# Deploying to Cloudflare (free plan)

## 1. Architecture

- One Cloudflare **Worker** named `in-one-touch` serves the whole app. The config is in `wrangler.jsonc`.
- Static assets: the React build (`frontend/dist`). A path that is not a file (for example `/devices`) gets `index.html`, so client-side routes work.
- Only `/api/*` runs Worker code. `backend/src/worker.ts` runs the existing Express app through Cloudflare's Node.js HTTP server support (`cloudflare:node`, `nodejs_compat`).
- Database: Postgres on **Neon** (free tier), reached through **Hyperdrive** (binding `HYPERDRIVE`). Prisma 7 talks to it with `@prisma/adapter-pg`, one client per request.
- The frontend calls `/api` on the same origin, so CORS does not matter in production.
- Local Node.js development (`server.ts`, Docker) works as before.

## 2. One-time setup

You need Node.js 22.12 or newer (24 recommended), a Cloudflare account and a Neon account. Both free plans are enough.

### 2.1 Create the Neon database

1. Go to <https://console.neon.tech> and click **New project**. Name it `in-one-touch` and pick the region closest to you.
2. On the project dashboard, click **Connect**. Keep the defaults (branch `main`, database `neondb`), and turn **Connection pooling off**. Hyperdrive does the pooling, and migrations need a direct connection.
3. Copy the connection string. It looks like this (the host has no `-pooler`):

   ```
   postgresql://neondb_owner:<password>@ep-example-123456.eu-central-1.aws.neon.tech/neondb?sslmode=require
   ```

   This string contains the password. Never commit it.

### 2.2 Create the tables and demo data in Neon

Run this once from your machine, in the repo root:

```bash
npm ci
cd backend
export DATABASE_URL='postgresql://neondb_owner:<password>@ep-example-123456.eu-central-1.aws.neon.tech/neondb?sslmode=require'
npx prisma migrate deploy   # creates the tables
npx prisma db seed          # 10 devices, 7 days of readings
unset DATABASE_URL
cd ..
```

The seed deletes all existing rows first. Run it again only when you want to reset the demo data.

### 2.3 Create the Hyperdrive configuration

```bash
npx wrangler login
npx wrangler hyperdrive create in-one-touch-db \
  --connection-string='postgresql://neondb_owner:<password>@ep-example-123456.eu-central-1.aws.neon.tech/neondb?sslmode=require' \
  --caching-disabled
```

Or use the dashboard: **Storage & Databases → Hyperdrive → Create configuration**, paste the connection string, and turn caching off.

Why caching is off: Hyperdrive caches read results for up to 60 seconds and does not clear them when you write. With caching on, a device you just registered can be missing from the list for a minute.

The command prints an `id`. Put it in `wrangler.jsonc`, replacing the placeholder:

```jsonc
"hyperdrive": [
  {
    "binding": "HYPERDRIVE",
    "id": "<your Hyperdrive id>",
    ...
  }
]
```

Commit and push this change. The id is not a secret: it only works inside your Cloudflare account. Do this **before** the first build, because the deploy fails while the placeholder is there.

## 3. Cloudflare dashboard: Workers Builds

1. Merge the `cloudflare-ready` branch into `master` (this repo's default branch) and push.
2. In the Cloudflare dashboard, go to **Workers & Pages → Create**. The default flow creates a **Worker**. That is correct for this repo, so do not switch to Pages.
3. Choose **Import a repository**, connect GitHub if asked, and select `malakh727/in-one-touch`.
4. Use these settings:

   | Setting | Value |
   | --- | --- |
   | Project name | `in-one-touch` (must match `name` in `wrangler.jsonc`) |
   | Production branch | `master` (the dashboard suggests `main`, which does not exist in this repo) |
   | Root directory | leave empty (repo root) |
   | Build command | `npm run build:cloudflare` |
   | Deploy command | `npx wrangler deploy` |
   | Non-production branch deploy command | leave the default |
   | Build variables | `NODE_VERSION` = `24` |

   You need no other variables or secrets. Workers Builds installs dependencies from `package-lock.json` by itself, and the database credentials live in Hyperdrive. `CORS_ORIGIN` is not needed because the frontend and the API share one origin.

   `build:cloudflare` generates the Prisma client and builds the frontend. `wrangler deploy` then bundles `backend/src/worker.ts` and uploads it with `frontend/dist`.

5. Click **Save and Deploy**. Your app is now at `https://in-one-touch.<your-subdomain>.workers.dev`. Every push to `master` deploys again.

## 4. Post-deploy checks

```bash
URL=https://in-one-touch.<your-subdomain>.workers.dev
curl -s "$URL/api/health"                              # {"status":"ok",...}
curl -s "$URL/api/devices" | head -c 300; echo         # JSON array with the seeded devices
curl -s -o /dev/null -w '%{http_code}\n' "$URL/devices" # 200 (SPA fallback)
```

Then open the URL in a browser:

- The overview page shows the KPI cards and charts.
- **Devices** lists the 10 seeded devices. Open one to see its readings.
- **Register** a device, then check that it appears in the list.
- Reload on `/devices` and `/alerts`: the page must load, not show a 404.

If something fails, open **Workers & Pages → in-one-touch → Logs** (observability is on in `wrangler.jsonc`), and check the build log under **Deployments**.

## 5. Local development

### Node.js (as before)

```bash
npm install
docker compose up postgres -d          # Postgres on localhost:5433
cp backend/.env.example backend/.env   # set DATABASE_URL to port 5433, see README
cd backend && npx prisma migrate deploy && npx prisma db seed && cd ..
npm run dev:backend                    # API on http://localhost:4000
npm run dev:frontend                   # UI on http://localhost:5174
```

`npm run dev:backend`, `npm run build` and `npm test` generate the Prisma client first. Prisma 7 no longer does this on `npm install`.

### Worker (same setup as production)

```bash
docker compose up postgres -d   # wrangler.jsonc's localConnectionString points here
npm run dev:worker              # builds, then runs `wrangler dev` on http://localhost:8787
```

`wrangler dev` connects straight to the database in `localConnectionString` instead of Hyperdrive. To use another database, set an environment variable. It needs a password, even a dummy one:

```bash
CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE='postgresql://user:password@localhost:5432/in_one_touch' npm run dev:worker
```

`wrangler dev` serves the built `frontend/dist`, so frontend changes need `npm run build:cloudflare` again. For UI work, the Node.js setup with Vite's hot reload is faster.

To type-check the Worker entry: `npm --prefix backend run typecheck:worker`.

## 6. Status / needs more work

- **Not deployed yet.** Everything was tested locally only: `wrangler dev` (workerd) against PostgreSQL 18, plus `wrangler deploy --dry-run`. Neon and Hyperdrive themselves are untested.
- **Manual step:** the Hyperdrive id in `wrangler.jsonc` is a placeholder (step 2.3). The first build fails until you replace it.
- **Bundle size:** about 5.8 MiB uncompressed and 1.6 MiB gzipped (1.1 MiB of the gzipped size is Prisma's query compiler, WebAssembly). This is under the old 3 MB gzip limit for free Workers. Cloudflare's limits page now lists 64 MiB uncompressed for both plans.
- **Free plan CPU limit (10 ms per request):** the first query in a new Worker instance loads Prisma's WebAssembly query compiler. If you see error 1102 ("Worker exceeded resource limits") in the logs, upgrade to Workers Paid ($5/month) or replace Prisma with plain `pg` queries in `device.service.ts`.
- **Free plan quotas:** 100,000 Worker requests and 100,000 Hyperdrive queries per day. The **Generate mock data** button sends one request per reading (24 hours × 4 metrics × each online device, about 670 requests and 1,300 queries per click).
- **Neon cold starts:** the free tier suspends the database after about 5 minutes without traffic. The first request after that is slower.
- **No authentication:** anyone with the URL can register devices and add readings. To clean up the demo, run the seed again (step 2.2).
- **Docker:** the images now also install `wrangler` (a root dev dependency), so they are larger. On Alpine, `workerd` prints a warning during install, which you can ignore. The Docker build was not re-tested for this change.
- **Duplicate device codes:** `createDevice` builds the code from the device count, so codes can repeat after deletions or with concurrent requests. This bug is older than this change.
