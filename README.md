# Amazon Ads Command Center

Multi-tenant dashboard for managing Amazon Advertising campaigns with rule-based recommendations.

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Frontend (Next.js)                │
│                    localhost:3000                    │
└──────────────────────┬──────────────────────────────┘
                       │ REST API
┌──────────────────────▼──────────────────────────────┐
│               Backend (FastAPI)                      │
│               localhost:8000                         │
│  ┌───────────┬────────────┬──────────────────────┐  │
│  │ Auth      │ Routes     │ Data Service (CSV)   │  │
│  │ JWT+BCrypt│ Brands/Orgs│ Pandas in-memory     │  │
│  └───────────┴────────────┴──────────────────────┘  │
│  ┌───────────────────────────────────────────────┐  │
│  │ REQUIRE_AUTH=false → demo CSV mode (default)  │  │
│  │ REQUIRE_AUTH=true  → JWT + PostgreSQL          │  │
│  └───────────────────────────────────────────────┘  │
└──────────────────────┬──────────────────────────────┘
                       │ (when auth enabled)
┌──────────────────────▼──────────────────────────────┐
│             PostgreSQL 16                            │
│             localhost:5432                           │
│  Organizations ─┬─ Users (owner/manager/viewer)     │
│                 ├─ Brands (per marketplace)          │
│                 └─ AuditLogs                         │
└─────────────────────────────────────────────────────┘
```

## Quick Start (Docker)

```bash
cp .env.example .env
docker-compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000/docs
- Postgres: localhost:5432

Run migrations:
```bash
docker-compose exec backend alembic upgrade head
```

## Dev Setup (without Docker)

### Backend
```bash
pip install -r requirements.backend.txt
# Default: demo CSV mode, no DB needed
uvicorn api.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### With PostgreSQL (optional)
```bash
export DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/adscommand
export DATABASE_URL_SYNC=postgresql://postgres:postgres@localhost:5432/adscommand
export REQUIRE_AUTH=true
export JWT_SECRET=your-secret-here
alembic upgrade head
uvicorn api.main:app --reload --port 8000
```

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `REQUIRE_AUTH` | `false` | Enable JWT auth + multi-tenancy |
| `DATABASE_URL` | `postgresql+asyncpg://...localhost...` | Async DB connection |
| `DATABASE_URL_SYNC` | `postgresql://...localhost...` | Sync DB (for Alembic) |
| `JWT_SECRET` | `dev-secret-change-me` | JWT signing secret |
| `JWT_ALGORITHM` | `HS256` | JWT algorithm |
| `JWT_EXPIRE_MINUTES` | `1440` | Token expiry (24h) |

## API Endpoints

### Existing (always available)
- `GET /api/health` — Health check
- `GET /api/v1/portfolios` — List portfolios
- `GET /api/v1/portfolios/summary` — Portfolio summary with date ranges
- `GET /api/v1/campaigns` — List campaigns with filtering
- `GET /api/v1/campaigns/{id}/summary` — Campaign detail
- `GET /api/v1/targeting` — Targeting data
- `GET /api/v1/search-terms` — Search term analysis
- `GET /api/v1/recommendations` — Rule-based recommendations
- `GET/POST/DELETE /api/v1/views` — Saved views

### Auth (when REQUIRE_AUTH=true)
- `POST /api/v1/auth/register` — Create org + owner account
- `POST /api/v1/auth/login` — Get JWT token
- `GET /api/v1/auth/me` — Current user info
- `POST /api/v1/auth/invite` — Invite user to org (owner only)

### Multi-tenant
- `GET/POST /api/v1/brands/` — List/create brands
- `GET/PATCH/DELETE /api/v1/brands/{id}` — Brand CRUD
- `GET/PATCH /api/v1/organizations/me` — Org settings

Use `X-Brand-Id` header for tenant-scoped requests.
