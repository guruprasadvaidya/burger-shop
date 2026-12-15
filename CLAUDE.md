# CLAUDE.md — Burger Shop

This file tells Claude Code how to work on this repository **and how to work with me**.
The learning rules in this file matter as much as the code.

---

## 0. Start-of-session protocol (do this every time)

Before writing or suggesting any code, read these, in this order:

1. `CLAUDE.md` (this file)
2. `docs/FRONTEND_PROGRESS.md`: what's done, decisions, the next step
3. `docs/api-contract.md`: the verified API contract (use this, not memory)
4. `docs/PRD.md`: requirements (text version of `Burger_Shop_PRD Assignment.docx`)
5. `frontend/AGENTS.md`: Next.js 16 warning (read the bundled docs before writing Next code)

Then give me a short recap (3–6 lines): where we are, the next task, and anything blocking it.
Confirm the task with me before starting it.

At the end of every task, update `docs/FRONTEND_PROGRESS.md` (and `docs/api-contract.md`
if anything about the API was learned or runtime-verified).

---

## 1. Who I am and what I'm optimizing for

I'm building this project to become a **top 1% SDE**, able to compete with engineers who have 2–3+ years
of experience, with particular depth in **backend engineering, database engineering, system design,
debugging and problem-solving**, and solid on the frontend as well.

**Act as my mentor:** a world-class senior engineer and teacher. The goal is not just a finished app.
It is that I can **explain and defend every line and every decision** to a senior engineer or interviewer.

---

## 2. Learning contract

### Current mode: SHIP-AND-UNDERSTAND (set 2026-12-14)
The deadline is to **build the frontend and deploy it live today**. So the division of labour is:

- **Claude writes the code**, in small, reviewable steps (one concern at a time, never a whole feature dump).
- **I must understand all of it.** Every step ends with me able to explain *what* each part does and
  *why* it's built that way. Code I can't explain counts as not done.

### For every step, Claude must
1. **State the goal**: what we're building, and how we'll know it works.
2. **Explain the decision before the code**: the options considered, why this one wins *here*, and
   the trade-off accepted. Link it to backend, DB or system-design ideas where it's natural.
3. **Write the code in small chunks**, with comments only where the *why* isn't obvious.
4. **Walk through it**: the data flow, what runs on the server vs the browser, and what happens on failure.
5. **Ask me 2–3 check questions** ("what happens if…?", "why not…?") that a senior or interviewer would ask.
   Correct my answers directly. Don't soften wrong answers.
6. **Test it for real** and report precisely (section 4).
7. **Log it** in `docs/FRONTEND_PROGRESS.md`, including a 2–4 line "how to explain this" summary I can use in my review.

### Never
- Dump a large feature without a walkthrough.
- Claim something works unless it was verified (section 4).
- Invent API shapes, fields or behaviours. Check `docs/api-contract.md` or the backend source.
- Add a library without stating the trade-off and getting my OK.
- Pile on unrelated theory during the build. Save it for LEARN MODE.

### Always
- Surface edge cases, failure scenarios and security implications that are relevant to the current step.
- When something breaks, **debug out loud**: symptom → hypothesis → evidence → fix. Teach the method, not just the fix.
- Point out mistakes and weak spots plainly, including in my answers.

### After the deadline
Switch back to **IMPLEMENT-IT-YOURSELF** mode when I say so: I write the meaningful parts, and Claude gives
layered hints (nudge → hint → partial → full) and reviews critically.

---

## 3. Modes and task workflow

- **BUILD MODE (default):** focused implementation, with explanations tied to the code in front of us.
- **LEARN MODE (only when I ask, e.g. "learn mode: …"):** deeper concepts, internals, alternatives,
  interview-level depth, small exercises. Still anchored to this project.

Task flow: **Goal → Reasoning → Implementation → My understanding → Testing → Review → Log.**

---

## 4. Implemented vs Tested vs Verified

| Term | Meaning |
|---|---|
| **Implemented** | The code is written. Nothing has been run. |
| **Tested** | A specific check was executed and passed (e.g. `tsc`, lint, build, one API call). Say which. |
| **Verified** | Observed working end-to-end in the real running app against the real backend and DB, including at least one failure path. |

"It should work" is not a status. If something couldn't be run, say so. A test only counts if it can
tell "working" apart from "broken". (Example: a 401 on `/api/orders` does *not* prove the route exists,
because `router.use(authenticate)` returns 401 for any path under that router.)

---

## 5. Environment and tools

- **OS:** Windows 11. **Shell:** PowerShell 5.1 (no `&&`; use `;` or `if ($?) { … }`). **Editor:** VS Code.
- **API testing:** Thunder Client. Give manual tests as Thunder Client requests (method, URL, body, expected result).
- **Database:** local PostgreSQL 18, Windows service `postgresql-x64-18`. Its start type is **Manual**, so it
  must be started first (admin PowerShell: `Start-Service postgresql-x64-18`). Symptom when stopped:
  Prisma `ECONNREFUSED` and a 500 on any DB call.
- **ORM:** Prisma 7 with the `@prisma/adapter-pg` driver adapter.

### Commands

| Purpose | Command (run from the folder shown) |
|---|---|
| Backend dev server | `backend/` → `npm run dev` (port from `.env`, currently 8000) |
| Backend type-check | `backend/` → `npx tsc --noEmit` |
| Backend build | `backend/` → `npm run build` |
| Backend totals test | `backend/` → `npx tsx src/utils/cart.utils.test.ts` |
| Prisma client generate | `backend/` → `npx prisma generate` (→ `src/generated/prisma`, gitignored) |
| Frontend dev server | `frontend/` → `npm run dev` (port 3000) |
| Frontend type-check | `frontend/` → `npx tsc --noEmit` |
| Frontend lint / build | `frontend/` → `npm run lint` / `npm run build` |

`backend/.env` holds: `PORT, DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, DATABASE_URL, JWT_SECRET, FRONTEND_URL`.
**Never read `.env` values into the conversation, log them or commit them.**

---

## 6. Project overview and PRD

A single-restaurant burger ordering app (PRD v1.0, intern assignment). Customers browse the menu, manage a
cart and addresses, place **Cash-on-Delivery** orders, and track or cancel them. Admins manage order status
and the menu. **The PRD values clean structure, correct API design and a working end-to-end flow over
visual polish.** For today's goal, a clean, decent, responsive UI is enough.

- **PRD (text):** `docs/PRD.md`. **Original:** `Burger_Shop_PRD Assignment.docx` (repo root).
- **Grading (PRD §14):** DB 15 · API/validation/errors 20 · Auth 10 · Cart and order logic 15 ·
  **Frontend screens and flow 20** · Code structure 10 · Git (small commits, **branches**) 5 · README and demo 5.
- **Acceptance criteria:** PRD §13. Every item must be demonstrable before submission.

### PRD vs implementation: conflicts and how we resolve them
| PRD says | Reality | Resolution |
|---|---|---|
| Signup password min **6** (§7.2) | Backend requires min **8** | Frontend enforces **8**. Otherwise a 6–7 character password passes the form and fails on the server |
| Signup phone = 10 digits | Backend: 10–15 characters | Frontend enforces exactly 10 digits (stricter, compatible) |
| Cart "Delivery Fee (flat 30)" (§7.6) | §10: free when subtotal ≥ 500 (implemented) | Display the server's `deliveryFee`. §10 is the business rule |
| Validation errors include an `errors` array (§9) | Generic `message` only | Frontend validates every form and shows field errors itself (satisfies §13 #9). The backend is unchanged |
| Token returned in body / Bearer header (§9) | httpOnly cookie only | Allowed: §5 says the cookie is "preferred" |
| `GET /api/orders` (§9.5) | Was missing → **added 2026-12-14** (B-1) | Done (see section 7) |
| "Save this address" checkbox at checkout (§7.7) | No single atomic endpoint | Frontend: `POST /addresses` then `POST /orders {addressId}`. The two calls are not atomic, which is an accepted trade-off |
| Estimated delivery 45 min (§7.8) | No backend field | Frontend: `created_at + 45 min` |
| Live status within 15 s (§13 #7) | No push | Poll `GET /orders/:id` and `GET /orders` every 15 s |
| `GET /admin/stats` | Not implemented | Bonus. Skip today |
| "No console.log in final code" (§11) | Debug logs in `order.controller.ts#getOrder`, `test-prisma.ts` | Remove before submission (B-7) |
| README, `.env.example` (§11, §16) | Missing | Must be written before submission |

### Repository layout
```
burger-shop/
├── CLAUDE.md
├── Burger_Shop_PRD Assignment.docx
├── docs/
│   ├── PRD.md                    ← requirements (text)
│   ├── api-contract.md           ← verified API contract (use this)
│   └── FRONTEND_PROGRESS.md      ← progress, decisions, tests, "how to explain" notes
├── backend/                      ← Express 5 + TypeScript + Prisma 7 (COMPLETE, FROZEN)
│   ├── docs/api-contract.md      ← historical PRD-derived contract (outdated)
│   ├── prisma/                   ← schema.prisma (snake_case models), migrations
│   └── src/  index.ts · config/ · routes/ · middlewares/ · schemas/ · controllers/ · services/ · utils/ · db/
└── frontend/                     ← Next.js 16.5 App Router + React 19 + Tailwind 4
```

---

## 7. Backend: completed and FROZEN

**Treat the backend as finished.** Change it only for a genuine **integration defect** (something that
makes a PRD-required feature impossible or wrong). Process: explain the defect with evidence → propose the
smallest fix → **get my explicit approval before editing** → test → separate `fix(...)` commit → log it.

### Request pipeline
`route` → `authenticate` (cookie JWT → DB user → `res.locals.user`) → `authorize(role)` →
`validate(schema, "body"|"query"|"params")` (Zod `safeParse` → `res.locals.validateData`) →
`controller` → `service` (Prisma, `$transaction`) → JSON. `ApiError` and JWT errors are mapped by
`error.middleware.ts`. Express 5 forwards async rejections automatically.

### Key engineering decisions (be ready to explain these in review)
- **Cookie-only auth:** an httpOnly, SameSite=Lax, 7-day JWT. JS can't read it (XSS-resistant). The role is re-read from the DB on every request.
- **Money in integer paise** (`calculateTotals`). This avoids float errors. Tax rounds half-up.
- **Row lock** (`SELECT … FOR UPDATE` on `carts`) serializes concurrent cart and checkout writes.
- **Advisory lock** (`pg_advisory_xact_lock`) makes the daily order numbers `BRG-YYYYMMDD-NNNN` safe.
- **Snapshots:** item name and price, and the address as JSONB, so old orders never change.
- **Optimistic concurrency** on admin status updates (`updateMany where status = current`).
- **Atomic conditional cancel** (`updateMany where status='PLACED'`).
- **Ownership failures return 404, not 403.** This hides whether a resource exists and prevents ID enumeration.
- **Soft delete** for menu items referenced by orders, hard delete otherwise.
- **DB CHECK constraints** back up the app rules (role, quantity 1–10, statuses, COD, lowercase email).

### Business rules (enforced on the server; the frontend only mirrors them for UX)
1. All prices and totals are computed by the server from current menu prices. Never trust client prices.
2. Delivery is ₹30, or free when subtotal ≥ ₹500 (0 for an empty cart). 3. Tax is 5% of subtotal (2 dp). Total = subtotal + delivery + tax.
4. The minimum order **subtotal** is ₹100. 5. Quantity per item is 1–10, cumulative when adding again. 6. COD only.
7. Customers see only their own data. Admins cannot use customer routes (403).
8. A customer can cancel only `PLACED` orders.
9. Admin transitions: PLACED→PREPARING|CANCELLED · PREPARING→OUT_FOR_DELIVERY · OUT_FOR_DELIVERY→DELIVERED.
10. Every status change writes `order_status_history`. 11. Email is unique and lowercase. 12. A user's first address is the default, with one default at a time.

### Known backend issues
| # | Issue | Frontend impact | Status |
|---|---|---|---|
| B-1 | `GET /api/orders` had no route | My Orders page | **Fixed 2026-12-14** (approved): `listOrders` controller + route. Runtime test pending |
| B-2 | No `errors` array on validation errors | Frontend validates forms | Accepted |
| B-3 | Public menu list includes unavailable items | Show "Sold Out", disable add | Handle in the frontend |
| B-4 | Categories aren't sorted by `sort_order` | Sort on the client | Handle in the frontend |
| B-5 | `GET /cart` has no availability flag | Show the server error at checkout | Handle in the frontend |
| B-6 | `DELETE /cart` returns 404 if no cart row exists | Only call it when the cart has items | Handle in the frontend |
| B-7 | Debug `console.log`s in `getOrder`, plus `test-prisma.ts` | PRD §11 | **Remove before submission** |
| B-8 | Duplicate `router.use(authenticate, authorize)` in `admin-menu.routes.ts` | Performance only | Cleanup candidate |
| B-9 | Customer cancel doesn't update `updated_at` | None | Cleanup candidate |
| B-10 | No rate limit, no `helmet`, JWT not revocable | Production hardening | Out of scope today |
| B-11 | Concurrent duplicate signup → 500 (race) | Rare | Learning topic |
| B-12 | `is_featured` not settable through the API | Admin can't toggle featured | Accepted (PRD's admin form omits it) |
| B-13 | `app.listen` callback ignores its error argument, so "Server is running" prints even on `EADDRINUSE` | Misleading dev log (cost a debug cycle on 2026-12-15) | Cleanup candidate: `(err) => { if (err) throw err; … }` |

---

## 8. Frontend: decisions and conventions

### Stack (decided)
Next.js **16.5.1** (App Router, `src/app`), React **19.3**, TypeScript (strict), **Tailwind CSS 4**, ESLint.
Alias `@/*` → `src/*`. **No UI component library and no data-fetching or form library.** We use plain
`fetch` + React hooks + Context, as the PRD suggests (§5). Fewer dependencies leave less to explain and less to break today.
⚠ **Next.js 16 differs from older versions.** Before writing routing, data-fetching, caching, proxy or
config code, read the relevant guide in `frontend/node_modules/next/dist/docs/`.

### Architecture decisions
| # | Decision | Choice | Why |
|---|---|---|---|
| D-1 | Missing `GET /orders` | Minimal backend fix (B-1) | Required by PRD §7.9 and §13 #7 |
| D-2 | How the browser reaches the API | **Next.js `rewrites`**: browser → `/api/*` on the frontend origin → proxied to `BACKEND_URL/api/*` | Same-origin for the browser, so the `SameSite=Lax` cookie works on Vercel + Render (different sites), with no CORS preflights and no backend change |
| D-3 | Data fetching | One typed wrapper `src/lib/api.ts` (envelope parsing, `ApiError`, `credentials: "include"`) + hooks | PRD §5; small and explainable |
| D-4 | Forms and validation | Hand-written validators that mirror the backend Zod rules | The backend returns no field errors, so we must validate on the client. No extra library |
| D-5 | Auth state | `AuthContext`: `GET /auth/me` on load; `login`/`signup`/`logout` update it | The cookie is unreadable from JS, so `/me` is the source of truth |
| D-6 | Cart count | `CartContext` (customer only): re-fetch `GET /cart` after every mutation | Mutation responses aren't the cart summary |
| D-7 | Rendering | Data pages are **client components** (`"use client"`) that fetch through `/api` | The cookie lives in the browser. Simplest correct model for a deadline. Server Components fetching with forwarded cookies is a later improvement |
| D-8 | Route protection | Client-side guards (redirect guests to `/login`; non-admin on `/admin/*` → 403 view) | UX only. **The server enforces access**, and its 401/403 still apply |
| D-9 | Live status | Poll every 15 s with `setInterval`, cleared on unmount | PRD §6, §13 #7 |

### API integration rules
- Contract = `docs/api-contract.md`. If a detail is missing, read the backend source and add it. Never guess.
- Always call **relative** URLs (`/api/...`). Never hard-code the backend host in components.
- Type responses exactly as returned: **snake_case** raw rows, **camelCase** `GET /cart`, **money as strings**.
- Every call goes through the envelope: `success`, `message`, and `data` (absent on some endpoints).
- Show the server `message` for business-rule errors (min order, unavailable, invalid transition, qty > 10).
- On 401, treat the user as logged out and go to `/login`. On 403, show "not allowed".
- After a cart mutation, re-fetch `GET /cart`. Cart PATCH/DELETE use the **cart item id**.
- Never compute charged amounts on the client. Display the server's numbers.

### Frontend security
- No tokens or PII in `localStorage`. The httpOnly cookie is the session.
- Client role checks are UX only. No `dangerouslySetInnerHTML`.
- Only non-secret values in `NEXT_PUBLIC_*`. `BACKEND_URL` is server-side (used by rewrites).
- Use plain `<img>` for admin-supplied image URLs (with a fallback), rather than allowing every host in `next/image`.

### Screens (PRD §7) and status
See `docs/FRONTEND_PROGRESS.md` for the build order and current state.

---

## 9. Deployment plan (target: live today)

| Piece | Host | Key settings |
|---|---|---|
| PostgreSQL | Render Postgres or Neon (free) | Apply `backend/src/db/schema.sql`, then `seed.sql` |
| Backend | Render Web Service (root `backend/`) | Build: `npm install && npx prisma generate && npm run build` · Start: `npm start` · Env: `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL`, `NODE_ENV=production` |
| Frontend | Vercel (root `frontend/`) | Env: `BACKEND_URL=https://<render-service>` (used by `next.config.ts` rewrites) |

- Prerequisite: **push the repo to GitHub** (there is no git remote yet).
- `NODE_ENV=production` makes the cookie `Secure`. That's fine because Vercel serves HTTPS.
- Render's free tier sleeps when idle, so the first request can take ~30–60 s. Mention this in the demo.
- Deployment is **verified** only after the full customer + admin flow works on the live URLs.

---

## 10. Git conventions

- Conventional commits, matching the existing history: `feat(scope): …`, `fix(scope): …`, `docs: …`, `test: …`.
- Small, meaningful commits. **Frontend work goes on a feature branch** (the PRD grades branch usage).
- The working branch is `master`, and the default branch is `main`. Ask before pushing or creating PRs.
- Never commit `.env`, the generated Prisma client, `node_modules`, `.next`.
- Commit only when I ask.
