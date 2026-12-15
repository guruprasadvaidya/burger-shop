# 🍔 Burger Shop — Online Ordering App

A full-stack burger ordering app: customers browse the menu, manage a cart, place **Cash-on-Delivery** orders
and track them live; the shop admin manages incoming orders and the menu.

**Live demo:** https://burger-shop-iota-three.vercel.app
**API:** https://burger-shop-api-7nzo.onrender.com

> Hosted on free tiers. The first request after a long idle period can take a few seconds.

---

## Features

**Customer**
- Sign up / log in (JWT in an httpOnly cookie)
- Menu with category tabs, search, veg/non-veg tags, "Sold Out" state
- Cart: quantity stepper, remove, clear, server-calculated totals, minimum-order and free-delivery hints
- Checkout with a saved or new address ("save this address"), order note, Cash on Delivery
- Order confirmation, order history, and order tracking with a **status timeline that refreshes every 15 seconds**
- Cancel an order while it is still `PLACED`

**Admin**
- Orders dashboard: Active / Completed tabs, status and date filters, auto-refresh
- Order detail with customer info and full status history; only **valid next statuses** are offered
- Menu management: add, edit, toggle availability, delete (soft delete if the item appears in past orders)

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| Backend | Node.js, Express 5, TypeScript, Zod validation, JWT, bcrypt |
| Database | PostgreSQL, Prisma 7 ORM (`@prisma/adapter-pg`) |
| Hosting | Vercel (frontend), Render (API + PostgreSQL) |

---

## Architecture

```
Browser ──HTTPS──▶ Vercel (Next.js)
                   │  rewrite: /api/*  ──▶  BACKEND_URL/api/*
                   ▼
                Render: Express API  ──private network──▶  PostgreSQL
```

The browser only ever talks to the frontend's own domain. Next.js **rewrites** (proxies) `/api/*` to the
Express API. This keeps the `SameSite=Lax` auth cookie first-party even though the frontend and backend are
hosted on different domains, so no CORS preflights or third-party cookies are needed.

Backend request pipeline: `route → authenticate → authorize(role) → validate (Zod) → controller → service (Prisma) → JSON`,
with a global error handler that never leaks stack traces.

---

## Key engineering decisions

- **Prices are calculated only on the server.** The client never sends prices; checkout re-reads the cart,
  re-checks availability and recalculates totals. Money is handled in **integer paise** to avoid floating-point errors.
- **One database transaction for checkout:** create the order, its items and the status history, then clear the
  cart. Either everything is saved or nothing is.
- **Concurrency safety:**
  - The cart row is locked with `SELECT … FOR UPDATE`, so a double-clicked "Place Order" creates exactly one
    order (the second request finds the cart empty). This was verified with two simultaneous requests.
  - A transaction-scoped advisory lock makes the daily order numbers (`BRG-YYYYMMDD-NNNN`) unique.
  - Status updates use a conditional `UPDATE … WHERE status = <current>` (optimistic concurrency), so a customer
    cancel and an admin status change can't both win.
- **Why snapshots?** Each order stores the item **name and price at purchase time** (`name_snapshot`,
  `price_snapshot`) and a JSON copy of the **delivery address** (`address_snapshot`). If the admin later changes a
  burger's price or a customer edits their address, past orders and receipts stay exactly as they were.
- **Order status rules** are enforced on the server (`PLACED → PREPARING | CANCELLED`, `PREPARING → OUT_FOR_DELIVERY`,
  `OUT_FOR_DELIVERY → DELIVERED`), and every change is written to `order_status_history`.
- **Security:** bcrypt password hashing, a 7-day JWT in an **httpOnly** cookie (not readable by JavaScript),
  role-based authorization, ownership checks that return **404 instead of 403** (so order ids can't be enumerated),
  parameterized queries via Prisma, CORS restricted to the frontend URL, and secrets kept in environment variables.
- **Soft delete:** menu items that appear in past orders are marked unavailable instead of being deleted.

---

## Run it locally

### Prerequisites
- Node.js 22+
- Docker Desktop, **or** PostgreSQL 16+ (with `psql`)

### 1. Database

**Option A: Docker (recommended).** Starts Postgres 18 on `localhost:5433` and loads the schema and seed data on first start.
```bash
docker compose up -d
```
Use this value in `backend/.env` (step 2):
```
DATABASE_URL=postgresql://postgres:postgres@localhost:5433/burger_shop
```
To reset to fresh seed data, run `docker compose down -v` (**deletes all data in this database**), then `docker compose up -d`.

**Option B: local PostgreSQL**
```bash
createdb burger_shop
psql -d burger_shop -f backend/src/db/schema.sql   # tables, constraints, indexes
psql -d burger_shop -f backend/src/db/seed.sql     # 4 categories, 12 menu items, 1 admin
```

The seeded admin is `admin@burgershop.com` / `Admin@123`. This is **for local development only**; change it
on any shared or deployed database.

### 2. Backend (http://localhost:8000)
```bash
cd backend
npm install
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
# edit .env: set DATABASE_URL and JWT_SECRET
npx prisma generate
npm run dev
```

### 3. Frontend (http://localhost:3000)
```bash
cd frontend
npm install
cp .env.example .env.local  # Windows PowerShell: Copy-Item .env.example .env.local
npm run dev
```

Open http://localhost:3000.

### Environment variables

| App | Variable | Purpose |
|---|---|---|
| backend | `DATABASE_URL` | PostgreSQL connection string |
| backend | `JWT_SECRET` | Secret for signing login tokens (long random value) |
| backend | `FRONTEND_URL` | Frontend origin allowed by CORS |
| backend | `PORT` | API port (default 8000; set automatically on Render) |
| backend | `NODE_ENV` | `production` makes the auth cookie `Secure` |
| frontend | `BACKEND_URL` | API base URL used by the `/api` proxy (read at build time) |

### Tests
```bash
cd backend
npx tsx src/utils/cart.utils.test.ts   # price calculation: delivery fee threshold, 5% tax rounding
```

---

## API overview

Base URL: `/api`. Responses use `{ success, message, data }`; errors use `{ success: false, message }`.
Full request/response details: [`docs/api-contract.md`](docs/api-contract.md).

| Area | Endpoints | Access |
|---|---|---|
| Auth | `POST /auth/signup`, `POST /auth/login`, `GET /auth/me`, `POST /auth/logout` | Public / logged in |
| Menu | `GET /menu/categories`, `GET /menu/items?category=&search=&featured=&page=&limit=`, `GET /menu/items/:id` | Public |
| Cart | `GET /cart`, `POST /cart/items`, `PATCH /cart/items/:itemId`, `DELETE /cart/items/:itemId`, `DELETE /cart` | Customer |
| Addresses | `GET /addresses`, `POST /addresses`, `PUT /addresses/:id`, `DELETE /addresses/:id` | Customer |
| Orders | `POST /orders`, `GET /orders`, `GET /orders/:id`, `PATCH /orders/:id/cancel` | Customer |
| Admin orders | `GET /admin/orders?status=&date=&page=&limit=`, `GET /admin/orders/:id`, `PATCH /admin/orders/:id/status` | Admin |
| Admin menu | `POST /admin/menu/items`, `PUT /admin/menu/items/:id`, `PATCH /admin/menu/items/:id/availability`, `DELETE /admin/menu/items/:id` | Admin |

---

## Business rules

- Delivery fee ₹30, **free** when the subtotal is ₹500 or more
- Tax 5% of the subtotal (rounded to 2 decimals); total = subtotal + delivery + tax
- Minimum order subtotal ₹100; 1–10 of each item
- Customers can cancel only `PLACED` orders; customers see only their own cart, addresses and orders

---

## Project structure

```
burger-shop/
├── backend/            Express API
│   ├── prisma/         Prisma schema + migrations
│   └── src/            routes · middlewares · schemas · controllers · services · utils · db (schema.sql, seed.sql)
├── frontend/           Next.js app
│   └── src/            app (pages) · components · context (auth, cart) · hooks · lib (api client, types)
└── docs/               PRD, API contract, progress log
```

---

## Known limitations

- Live status uses 15-second polling rather than WebSockets (simple and enough for this scale).
- No rate limiting on login yet; JWTs can't be revoked before they expire.
- Free hosting tiers: the database plan is temporary, and the API may cold-start after inactivity.
