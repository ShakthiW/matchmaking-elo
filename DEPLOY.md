# Fiero — Production Deployment Guide

Architecture target optimized for low-latency Sri Lanka / Colombo traffic (**Singapore `ap-southeast-1` / `sin1`**):

- **Frontend PWA:** Next.js `16.5.2` (App Router, Cache Components, Partial Prefetching) on **Vercel (`sin1`)**
- **Backend API:** Go `1.26` + Gin + GORM (`distroless` multi-stage Docker container) on **Fly.io (`sin`)** or **Google Cloud Run (`asia-southeast1`)**
- **Database:** **Neon PostgreSQL** (`aws-ap-southeast-1`)
- **Cache / Sessions / ZSET Leaderboards:** **Upstash Redis KV** (Vercel Marketplace, `ap-southeast-1`)

---

## 1. Provision Neon PostgreSQL (`ap-southeast-1`)

1. Create a Neon project in **`AWS Asia Pacific (Singapore) — ap-southeast-1`** with database `game_elo`.
2. Copy **both** connection strings from the Neon dashboard:
   - **`DATABASE_URL`** — **Pooled** connection string (hostname contains `-pooler`, `?sslmode=require`). Used by GORM at runtime with `PreferSimpleProtocol: true` for PgBouncer transaction-pooling compatibility.
   - **`DATABASE_DIRECT_URL`** — **Direct** connection string (no `-pooler`, `?sslmode=require`). Used by the embedded SQL migration runner (`migrations/0001`–`0005`) for DDL safety.

---

## 2. Provision Upstash Redis KV (Vercel Marketplace)

1. In Vercel Dashboard → **Storage / Marketplace** → add **Upstash for Redis** in **`ap-southeast-1` (Singapore)**.
2. Copy the TLS Redis URL:
   ```text
   REDIS_URL=rediss://default:<UPSTASH_PASSWORD>@<endpoint>.upstash.io:6379
   ```
3. `internal/cache/redis.go` automatically configures TLS when `REDIS_URL` starts with `rediss://`.

---

## 3. Deploy the Go API (`game-elo-backend`)

### Required Environment Variables

| Variable | Example / Notes |
| --- | --- |
| `APP_ENV` | `production` (enforces `Secure` cookies, disables dev admin seed) |
| `PORT` | `8080` |
| `CORS_ORIGINS` | `https://rally.lk,https://www.rally.lk` (comma-separated, no trailing slash) |
| `DATABASE_URL` | Neon **pooled** (`-pooler`) PostgreSQL DSN with `sslmode=require` |
| `DATABASE_DIRECT_URL` | Neon **direct** PostgreSQL DSN with `sslmode=require` |
| `REDIS_URL` | Upstash TLS `rediss://default:...@...upstash.io:6379` |
| `JWT_SECRET` | Cryptographically random 32+ byte secret (`openssl rand -base64 48`) |
| `AUTO_MIGRATE` | `true` (runs the idempotent migrations in `migrations/` on boot via `DATABASE_DIRECT_URL`) |
| `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` | Web Push keys for chat alerts. Generate once with `go run ./cmd/vapidkeys` and keep them stable (changing them drops every device's subscription). Leave empty to turn push off. |
| `VAPID_SUBJECT` | `mailto:` address push services can contact, e.g. `mailto:admin@fiero.app` |
| `FEATURE_FRIENDS` | `false` until Phase 2. Keeps "Add friend" showing "Coming soon". |
| `INTERNAL_PROXY_SECRET` | Random string shared with the web app (`openssl rand -hex 32`); set the same value on Vercel. Lets the API rate-limit sign-in, sign-up and token refresh per browser IP. Without it, every player shares one allowance because all those calls come from the web server. |

**Live chat (WebSockets).** The API serves `GET /v1/realtime` as a WebSocket. Browsers connect straight to the API, not through Vercel, so:
- `CORS_ORIGINS` must list the web app's origin; the socket checks it.
- Fly.io: no extra settings. Cloud Run: add `--timeout 3600` (sockets reconnect after the 60-minute cap, and the app catches up on missed messages automatically).
- Redis pub/sub carries events between API machines, so scaling to several instances needs no sticky sessions.

### Option A — Deploy to Fly.io (`sin` Singapore)

```bash
cd /Users/shakthirw/Downloads/game-elo-backend
fly launch --region sin --no-deploy --dockerfile Dockerfile
fly secrets set \
  APP_ENV=production \
  CORS_ORIGINS="https://your-vercel-domain.vercel.app" \
  DATABASE_URL="postgres://...-pooler.../game_elo?sslmode=require" \
  DATABASE_DIRECT_URL="postgres://.../game_elo?sslmode=require" \
  REDIS_URL="rediss://default:...@...upstash.io:6379" \
  JWT_SECRET="$(openssl rand -base64 48)" \
  AUTO_MIGRATE=true \
  VAPID_PUBLIC_KEY="..." VAPID_PRIVATE_KEY="..." VAPID_SUBJECT="mailto:admin@fiero.app"
fly deploy
```

### Option B — Deploy to Google Cloud Run (`asia-southeast1`)

```bash
cd /Users/shakthirw/Downloads/game-elo-backend
gcloud run deploy project-rally-api \
  --source . \
  --region asia-southeast1 \
  --platform managed \
  --allow-unauthenticated \
  --port 8080 \
  --min-instances 0 \
  --max-instances 10 \
  --timeout 3600 \
  --set-env-vars "APP_ENV=production,AUTO_MIGRATE=true,CORS_ORIGINS=https://your-vercel-domain.vercel.app" \
  --set-secrets "DATABASE_URL=RALLY_DB_URL:latest,DATABASE_DIRECT_URL=RALLY_DB_DIRECT_URL:latest,REDIS_URL=RALLY_REDIS_URL:latest,JWT_SECRET=RALLY_JWT_SECRET:latest"
```

### Seed Initial Sports, Scoring Profiles & Colombo Venues

Run once against the production Neon database (safe and idempotent):

```bash
cd /Users/shakthirw/Downloads/game-elo-backend
DATABASE_URL="<NEON_POOLED_URL>" DATABASE_DIRECT_URL="<NEON_DIRECT_URL>" APP_ENV=production \
  GOTOOLCHAIN=local go run ./cmd/seed
```

> **Note:** In `APP_ENV=production`, the dev `admin@rally.lk` account is intentionally **not** auto-seeded. Promote your real admin user via SQL:
> ```sql
> UPDATE users SET role = 'admin' WHERE email = 'founder@rally.lk';
> ```

Verify API health:
```bash
curl -s https://api.rally.lk/health
# Expected: {"status":"ok","postgres":"ok","redis":"ok",...}
```

---

## 4. Deploy the Next.js `16.5.2` PWA (`game-elo`) to Vercel

### Required Environment Variables (Vercel Project Settings)

| Variable | Value |
| --- | --- |
| `API_BASE_URL` | `https://api.rally.lk` (server-only — never exposed to browser chunks) |
| `NEXT_PUBLIC_APP_URL` | `https://rally.lk` |
| `INTERNAL_PROXY_SECRET` | Same value as on the API. Server-only. |
| `REALTIME_PUBLIC_URL` | Optional. The API origin browsers use for live chat if it differs from `API_BASE_URL` (e.g. when `API_BASE_URL` is a private address). |

### Deploy via Vercel CLI

```bash
cd /Users/shakthirw/Downloads/game-elo
pnpm build          # Verify clean static + Partial Prerender (PPR) output
vercel --prod       # Or push to main with Vercel Git integration connected
```

Recommended Vercel settings:
- **Function Region:** `sin1` (Singapore) to minimize RTT to Neon `ap-southeast-1` and the Go API.
- **Node.js Version:** `22.x`
- **Build Command:** `pnpm build`

---

## 5. Post-Deploy Production Smoke Checklist

1. `GET https://api.rally.lk/health` returns `postgres: "ok"` and `redis: "ok"`.
2. Open `/` — verify instant static shell render (PPR) and 15 Colombo venues under `/discover?tab=venues`.
3. Register an 18+ account (`/register`) with PDPA consent → verify HttpOnly `rally_access_token` + `rally_refresh_token` cookies carry `Secure; SameSite=Lax`.
4. Complete `/onboarding` → verify player starts at `1200 (Provisional)` on `/ranks?pool=all`.
5. Create a Squad (`/squads/new`), post a weekly Squad Session (`/sessions/new`), verify WhatsApp share text, 1-tap RSVP, logistics chat `403` isolation for non-attendees, and `Spawn Next Session`.
6. Record a ranked `3×15` BWF match → confirm as opponent → verify zero-sum Elo update + Redis leaderboard rank update.
7. Chat: accept a challenge between two test accounts → both see the chat under Messages, messages arrive without a refresh, and cancelling the match closes it. With the backend running, `API=https://api.rally.lk node scripts/e2e-chat.mjs` (in `game-elo-backend`) runs the full chat check against throwaway accounts.
8. Push: on a phone (iPhone: add to Home Screen first), turn on notifications under Messages, close the app, and send it a message from another account.
9. Run `POST /v1/admin/leaderboards/rebuild` from `/admin` if Redis was freshly provisioned after existing matches were imported.

