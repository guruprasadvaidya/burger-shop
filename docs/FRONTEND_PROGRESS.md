# Frontend Progress Log

> Read this at the start of every session, after `CLAUDE.md`. Update it after every task.
> Status words: **Implemented** (written) · **Tested** (a named check passed) · **Verified** (seen working end-to-end, including a failure path).

---

## Current status

- **Live since 2026-12-15:** https://burger-shop-iota-three.vercel.app (API: https://burger-shop-api-7nzo.onrender.com).
- **F-00 … F-11 done.** Submission cleanup (F-10) is on branch `chore/submission`.
- **Next (bonus, PRD §15), on branch `feature/bonus-tests-docker`:** F-12 Docker Compose for Postgres → F-13 Jest unit tests (price calculation + status transitions).
- **Mode for F-12/F-13: GUIDED.** The user writes and runs the code step by step; Claude explains, hints and reviews (the user wants to learn testing and Docker hands-on).

---

## Build plan for today

Each step: build → explain → check questions → test → log → commit (on a feature branch).

| # | Step | PRD | Status |
|---|---|---|---|
| F-00 | Git: commit docs + B-1 fix; create the `feature/frontend` branch; commit the Next starter | §14 Git | Done |
| F-01 | Foundation: `next.config.ts` rewrites, `lib/api.ts`, API types, `AuthContext`, `CartContext`, layout + navbar | §5, §7.13 | Done |
| F-02 | Login + Signup pages, client validation, role-based redirect | §7.2, §7.3 | Done |
| F-03 | Home (featured) + Menu (tabs, search, Sold Out) + Item detail | §7.1, §7.4, §7.5 | Done |
| F-04 | Cart page (stepper, remove, clear, totals, min-order hint) | §7.6 | Done |
| F-05 | Checkout (saved or new address, save checkbox, note, COD) + Success page | §7.7, §7.8 | Done |
| F-06 | My Orders + Order detail (timeline, cancel, 15 s polling) | §7.9, §7.10 | Done |
| F-07 | Admin orders dashboard (Active/Completed tabs, filters, next-status action) | §7.11 | Done |
| F-08 | Admin menu management (table, add/edit, availability, delete) | §7.12 | Done |
| F-09 | Guards, 403 page, loading/error/empty states, responsive pass | §7.13 | Done |
| F-10 | Submission hygiene: remove console.logs (B-7), README, `.env.example`, lint | §11, §16 | Done |
| F-11 | Deploy: GitHub → hosted Postgres → Render backend → Vercel frontend; verify the full flow live | §15 | Verified |
| F-12 | Bonus: Docker Compose for Postgres (auto-loads schema + seed) | §15 | Verified |
| F-13 | Bonus: Jest unit tests for `calculateTotals` and status transitions | §15 | Tested |
| F-14 | Rebrand to BUNZO, Gen Z copy, logo, item emoji, mobile bottom nav | §7 | Verified locally, not deployed |

---

## Decisions

Resolved on 2026-12-14. Full rationale is in CLAUDE.md §8 (D-1…D-9).

| # | Decision | Choice |
|---|---|---|
| D-1 | Missing `GET /orders` | Minimal backend fix (done) |
| D-2 | API access | Next.js rewrites `/api/*` → backend (same-origin cookie) |
| D-3 | Data fetching | Typed `fetch` wrapper `lib/api.ts` + hooks |
| D-4 | Forms | Hand-written validation mirroring backend rules (password ≥ 8, phone 10 digits, pincode 6 digits) |
| D-5 | Auth state | `AuthContext` from `GET /auth/me` |
| D-6 | Cart count | `CartContext`, re-fetched after mutations |
| D-7 | Rendering | Client components for data pages |
| D-8 | Route protection | Client guards (UX); the server enforces access |
| D-9 | Live status | 15 s polling |
| — | PRD location | `docs/PRD.md` (done) |

---

## Task log

### F-13 — Jest unit tests  (2026-12-15)
- **Files:** `backend/jest.config.js`, `cart.utils.test.ts` (delivery fee edges, tax rounding, totals, invalid input), `order-status.utils.test.ts` (all 25 status pairs, unknown status, HTTP 400). Run with `npm test` in `backend/`.
- **Who wrote what:** the user did the setup, the ₹500 and ₹499.99 tests and the first deliberate break. Claude wrote the rest at the user's request.
- **Setup:** `@swc/jest`, not `ts-jest`, because `ts-jest` requires TypeScript below 7. No ESM flags needed. SWC does not check types, so `npx tsc --noEmit` is still needed.
- **Status: Tested.** 40 tests and `tsc` passed. Six bugs planted one at a time in a throwaway copy each made at least one test fail. Services, routes and the database have no automated tests.
- **Lesson:** a test named "charges ₹30 at ₹499.99" passed while checking ₹529. Jest checks the code, not the name.
- **How to explain this:** "I unit-tested the pure functions where a bug costs money or breaks an order. I test at the limits, and I take expected values from the requirements, not from the code's output."

### F-14 — Rebrand to BUNZO + mobile navigation  (2026-12-15)
- **Decisions (user):** name **BUNZO** (trademark and domain not checked), full Gen Z voice, winking-bun logo, matching emoji for items without a photo. Button labels named in the PRD (Order Now, Add to Cart, Place Order, Track Order…) and all validation errors stay plain.
- **Files:** `globals.css` (brand colour tokens), `layout.tsx` (Bagel Fat One display font, title, icons), `Navbar.tsx` (one link list, two layouts: header on wide screens, fixed bottom tabs on phones), `lib/foodEmoji.ts` + `FoodImage.tsx` (emoji per item), `public/logo.svg`, `public/apple-icon.png`, `cart/page.tsx` (rows wrap on phones), and copy on all customer pages. The default Next.js `favicon.ico` was removed. No backend change.
- **Why the old mobile nav stacked:** the links sat in a `flex-1 flex-wrap` box between the logo and the auth buttons. On a phone that box shrank to the width of one link, so Cart wrapped under Menu.
- **Status: Verified locally** (production build, local backend + DB, headless Chrome at 320, 360 and 1280 px): signup, cart, checkout page, order, tracking, cancel; wrong login → 401; Sold Out state; admin nav. `tsc`, lint and `next build` passed. **Not yet checked:** a real phone, and the live site (not deployed).
- **Debugging lesson:** the running dev server served stale CSS, so brand-coloured buttons were invisible although `tsc` and lint passed. A clean production build contained the right CSS, which separated "my code is wrong" from "the server is stale". Restarting did **not** fix it, because the cache is on disk (`.next/dev`); changing `globals.css` forced a recompile. If it returns: stop the server, delete `frontend/.next/dev`, start again.
- **Incident: every API call returned 500 (2026-12-15).** A Jest test had been pasted into `cart.utils.ts`, with `calculateTotals` commented out. The services import it, so the backend crashed at startup while `tsx watch` stayed open and looked alive. Fix: restored the function from git and moved the test to `cart.utils.jest.test.ts`. Lesson: a plain-text 500 from port 3000 means Express was never reached, so read the backend terminal first.
- **Found, not fixed (B-14, needs approval):** two simultaneous first `GET /cart` calls for a new user → one returns 500 (`P2002` on `carts.user_id`), because `getCart` upserts the cart row. The cart page can then show an error or stay on loading until a reload. Normal signup lands on `/menu`, which makes one call, so it is rare.
- **Revised after user review:** one emoji per item, shown larger. The earlier pairs (e.g. burger + chilli) looked cluttered. Combos use a burger on a mustard tile.
- **Known limit:** `GET /cart` and `GET /menu/items/:id` don't return the category, so those pages pick the emoji from the name only. An item with an unusual name shows 🍽️ there.
- **How to explain this:** "Colours are theme tokens, so a rebrand changes one file instead of every component. The nav has one list of links rendered in two layouts, so they can't drift apart. Emoji are derived from the item name on the client because the database has no food-type field; a real photo always wins."

### F-12 — Docker Compose for Postgres  (2026-12-15, guided: written and run by the user)
- **Files:** root `docker-compose.yml`: `postgres:18`, dev-only credentials, port `127.0.0.1:5433:5432` (5433 avoids the Windows Postgres on 5432; `127.0.0.1` keeps it off the LAN), named volume `pgdata`, `schema.sql` / `seed.sql` mounted read-only into `/docker-entrypoint-initdb.d/` as `01-` / `02-`.
- **Status: Verified.** Logs showed both init scripts run (9 tables, 5 indexes, 4 + 12 + 1 rows); `psql` inside the container returned seed items; backend with `DATABASE_URL` → `:5433` served the menu (`total: 12`); admin login from the browser → empty orders dashboard (the old DB has orders, so this proves the switch); wrong password → "Invalid credentials".
- **Debugging story:** the dashboard first showed old orders. Hypotheses: `.env` not saved / server not restarted / code reads other vars. Evidence: code reads only `DATABASE_URL`; `.env` pointed to 5433; the process on port 8000 started before `.env` was saved, and a forgotten backend from the previous day still held the port. The new server printed "Server is running" anyway (B-13). Fix: stop the old process, restart. Lessons: `dotenv` is read once at startup; "12 items" could not distinguish the two DBs (a weak test); a success log that ignores errors is not evidence.
- **How to explain this:** "An image is the packaged software, a container is a running copy, and a volume keeps the data outside the container. The init scripts run only when the volume is empty, so `docker compose up` gives any developer the same Postgres version and the same seed data with one command."

### F-10 — Submission hygiene  (2026-12-15)
- **Done:** removed debug `console.log`s from `getOrder` and the commented debug block in `order.service.ts`; deleted `test-prisma.ts` (B-7). Added `backend/.env.example` and `frontend/.env.example` (placeholders only; `.gitignore` allows `!.env.example`). Wrote the root `README.md`: live links, features, architecture, key decisions, "Why snapshots?", local setup + seed, env table, API list, business rules, limitations.
- **Status: Tested.** Backend `tsc` passed after the cleanup. The README's fresh-clone steps (§13 #10) have **not** been run from a clean clone yet.
- **Decision (F-13):** Jest over Vitest, because Jest is the most widely used and is what the PRD names. Accepted cost: the backend is native ESM (`"type": "module"`), so Jest needs extra ESM + TypeScript setup.
- **How to explain this:** "`.env.example` documents which variables are needed without exposing their values; the real `.env` stays gitignored. I removed debug logs because they leak internals and add noise in production logs (PRD §11)."

### F-11 — Deployment  (2026-12-15)
- **Live URLs:** frontend `https://burger-shop-iota-three.vercel.app` (Vercel, root `frontend/`, env `BACKEND_URL`) · backend `https://burger-shop-api-7nzo.onrender.com` (Render web service, Singapore, free, root `backend/`, build `npm install --include=dev && npx prisma generate && npm run build`, health check `/`) · database: Render Postgres free, Singapore, loaded with `schema.sql` + `seed.sql` via `psql`, admin password rotated (old `Admin@123` → 401 in production).
- **Why not Neon:** the compute stayed in "starting up" on two attempts. Plan: move to Neon (free forever) before the Render free DB expires (~30 days after 2026-12-15). Only `DATABASE_URL` changes.
- **Status: Verified (customer flow + access control)** against the live site: pages 200; categories through the Vercel proxy; `/auth/me` without a cookie → 401; signup → the `token` cookie is set on **`burger-shop-iota-three.vercel.app`** with `Secure` and `HttpOnly` (proves the same-origin proxy design works in production); `/auth/me` with the cookie → 200; add to cart → cart → place order `BRG-20261215-0001` → my orders → cancel; customer → `/admin/orders` → 403; order detail without login → 401. Test account `live-test-1315891367@example.com` (its order was cancelled). Admin login on the live site **verified by the user** (2026-12-15), after fixing a corrupted hash (see below). `FRONTEND_URL` on Render set to the Vercel URL (Save and deploy, a runtime value). UptimeRobot monitor active on the backend `/`.
- **Incident: admin login failed in production.** Symptom: both the new and old passwords rejected. Diagnosis: the stored hash had length 26 starting `.fDDh/6` (valid bcrypt is 60 starting `$2b$12$`). Root cause: the `UPDATE` was run through a **double-quoted PowerShell string**, which expanded every `$…` in the hash as a variable. Fix: ran the `UPDATE` inside an interactive `psql` session (no shell in between), then re-checked length 60 / `$2b$12$`. Lesson: never pass `$`-containing data through double-quoted PowerShell strings; verify stored secrets by shape (length/prefix) without revealing them.
- **Debugging lesson:** my test helper printed "2" and "1" for the expected-failure tests, because indexing a string returns its first character. Failure paths are exactly where test harnesses break, so I re-ran them properly before claiming a pass.
- **Follow-ups:** set Render `FRONTEND_URL` to the Vercel URL; UptimeRobot ping on the backend `/` every 10 min; `npm audit` review; F-10 (README, `.env.example`, remove debug `console.log`s).

### F-08 — Admin menu management  (2026-12-14)
- **Files:** `src/app/admin/menu/page.tsx` (table, availability switch, add/edit form, delete with soft/hard feedback).
- **Status: Tested.** `tsc` and lint passed; page → 200. API through the proxy (local DB): create → 201; full PUT → 200; PUT with missing keys → 400; availability toggle → 200; deleting a never-ordered item → hard delete (`data: null`); deleting French Fries (in past orders) → soft delete (`is_available=false`), then restored. Browser check by the user is pending.
- **How to explain it:** "Edit uses PUT, which is a full replacement, so the form always sends every field, with empty optional fields sent as null. The availability switch uses PATCH, which changes one field. Delete is decided by the server: an item that appears in past orders is only marked unavailable, so order history and reports stay intact. The UI reads whether `data` is null to tell the admin which of the two happened."

### F-07 — Admin orders dashboard + admin order detail  (2026-12-14)
- **Files:** `src/lib/orderStatus.ts` (`NEXT_STATUSES` mirrors the backend transition map), `src/app/admin/orders/page.tsx` (Active/Completed/All tabs, status + date filters, 15 s polling, pagination), `src/app/admin/orders/[id]/page.tsx` (customer info, history with "by", next-step buttons).
- **Status: Tested.** `tsc` and lint passed; pages → 200. API through the proxy: today's active list (comma-separated statuses + IST date) → 3 orders; completed → 5; PLACED → DELIVERED jump → 400 `Invalid order status transition`; detail shows customer email and history attribution ("by Admin"). Browser check by the user is pending.
- **How to explain it:** "The admin only sees buttons for valid next statuses, mirrored from the backend's transition map, so mistakes are impossible in the UI. The server still runs `assertTransition` and the optimistic-concurrency check, so a hand-crafted PATCH or a race with a customer cancel is rejected with a clear 400. After every action we re-fetch the full order instead of trusting local state. The list polls every 15 s, so new orders appear on their own."

### F-06 — My Orders + Order detail (timeline, cancel, 15 s polling)  (2026-12-14)
- **Files:** `src/app/orders/page.tsx`, `src/app/orders/[id]/page.tsx`, `src/hooks/usePolling.ts`, `src/components/StatusBadge.tsx`, `StatusTimeline.tsx`, `OrderItemsTable.tsx`.
- **Status: Tested.** `tsc` and lint passed; pages → 200. API through the proxy: another customer opening A's order → 404; cancel PLACED → 200 with history PLACED>CANCELLED; cancel again → 400; **race:** admin moves to PREPARING, then customer cancel → 400 `Only placed orders can be cancelled`, and the customer sees PREPARING. **Verified** by the user in the browser, including an admin status change (Thunder Client) appearing on the customer page within 15 s without a reload. Production builds pass locally: backend `npm run build` and frontend `next build` (11 routes).
- **How to explain it:** "Live status uses polling every 15 seconds: simple, works through the proxy, and needs no backend change. The trade-off is up to 15 s of delay. The timer is cleared on unmount, paused while the tab is hidden, and stopped once the order is Delivered or Cancelled. If a cancel loses a race with the admin, the backend's conditional update rejects it, and we show the message and re-fetch the real status. Order items display snapshots, so old orders never change when menu prices do."

### F-05 — Checkout + Order success  (2026-12-14)
- **Files:** `src/app/checkout/page.tsx`, `src/app/orders/[id]/success/page.tsx`.
- **Status: Tested.** `tsc` and lint passed; both pages → 200. API flow through the proxy: `POST /addresses` → id 6, auto-default (the user's first address). **Concurrency test:** two simultaneous `POST /orders` for the same cart → A `201 BRG-20261214-0002`, B `400 "Your cart is empty"`, and the cart is empty afterwards. This proves the backend's `FOR UPDATE` cart lock prevents duplicate orders. Browser check by the user is pending.
- **Debugging lesson:** the first concurrency attempt returned 401 twice because PowerShell 5.1 silently drops a hand-set `Cookie` header. The test was broken, not the app. Always validate the test before trusting its result.
- **How to explain it:** "Checkout never sends prices. It sends only an address choice, a note and COD; the server re-reads the cart and recalculates everything in one transaction. A double-click is blocked twice: the button disables, and the backend row-locks the cart, so the second request finds it empty. 'Save this address' takes two calls, so I keep the created address id and reuse it on retry, which avoids duplicate addresses after a partial failure."
- **Deployment TODO:** change the seeded admin password (`Admin@123` was guessable in 2 tries) on the live database.

### F-04 — Cart page + route guard  (2026-12-14)
- **Files:** `src/app/cart/page.tsx`, `src/context/CartContext.tsx` (+ `updateQuantity`, `removeItem`, `clearCart`), `src/hooks/useRequireRole.ts`, `src/components/Guard.tsx` (403 view), `src/components/PriceSummary.tsx`.
- **Status: Tested.** `tsc` and lint passed; `/cart` → 200; every cart API the page uses was exercised through the proxy (see the api-contract log). Browser check by the user is pending.
- **How to explain it:** "The cart page never calculates charged money. Each change is sent to the server, and then the cart summary is re-fetched, so the screen always matches what checkout will charge. Buttons are disabled while a change runs, which is the UI version of the backend's row lock. The min-order and free-delivery messages use client maths only as hints; the server enforces the real rules. Pages are wrapped in a `Guard` that sends guests to login and shows a 403 to the wrong role. That's UX only, because the API enforces access anyway."

(F-03 was browser-verified by the user.)

### F-03 — Home, Menu, Item detail  (2026-12-14)
- **Files:** `src/app/page.tsx` (hero + featured), `src/app/menu/page.tsx` (category tabs, debounced search, pagination), `src/app/menu/[id]/page.tsx` (quantity 1–10), `src/components/AddToCartButton.tsx`, `MenuItemCard.tsx`, `FoodImage.tsx`.
- **Status: Tested.** `tsc` and lint passed; `/`, `/menu`, `/menu/1`, `/menu/9999` → 200; through the proxy, featured returns 4 items and `category=Sides&search=fries` returns French Fries and Peri Peri Fries. Browser check by the user is pending.
- **How to explain it:** "Each menu response is tagged with the query it belongs to, and the effect cleanup marks older requests stale, so a slow old response can never overwrite newer results (a race condition). Search is debounced by 300 ms to cut requests. Add-to-cart rules live in one component: guests are sent to login with a safe `next` path, admins don't see the button, and sold-out items are disabled. The server's error message (e.g. the max-10 rule) is shown as-is."

(F-02 was browser-verified by the user: signup, login, logout and field errors all work.)

### F-02 — Login and Signup pages  (2026-12-14)
- **Files:** `src/lib/validation.ts`, `src/components/ui.tsx` (`Field`, `Button`, `ErrorBox`, `Spinner`), `src/app/login/page.tsx`, `src/app/signup/page.tsx`.
- **Status: Tested.** `tsc` and lint passed; `/login` and `/signup` → 200 with the form rendered. Browser check by the user is pending.
- **How to explain it:** "Forms validate on the client first because the backend only returns a generic 400. The rules mirror the backend, and we're stricter where the PRD and backend disagree (password 8, phone exactly 10 digits). After login we redirect by role, and the `?next=` path is accepted only if it's an in-site path, which prevents an open redirect. The submit button is disabled while the request runs, to prevent double submits."

### F-01b — AuthContext, CartContext, Navbar, layout  (2026-12-14)
- **Files:** `src/context/AuthContext.tsx`, `src/context/CartContext.tsx`, `src/components/Navbar.tsx`, `src/app/providers.tsx`, `src/app/layout.tsx`, `src/app/globals.css`, temporary `src/app/page.tsx`.
- **Status: Tested.** `tsc --noEmit` passed; `npm run lint` passed; `GET /` → 200 with the navbar rendered. The client-side login switch (Login → "Hi, name") isn't browser-verified yet; that happens in F-02 once the login page exists.
- **How to explain it:** "Because the auth cookie is httpOnly, the client learns who is logged in by calling `/auth/me` once, inside a React Context that every page shares. The cart context loads only for customers, since an admin would get a 403, and it re-fetches the server-computed summary after every change instead of trusting local maths. The navbar hides the login area while auth is loading, so a logged-in user never sees a 'Login' flash."

### F-01a — API proxy, fetch wrapper, types, formatters  (2026-12-14)
- **Files:** `frontend/next.config.ts` (rewrites `/api/:path*` → `BACKEND_URL/api/:path*`), `frontend/.env.local` (gitignored), `src/lib/api.ts` (`api<T>()`, `ApiError`), `src/lib/types.ts`, `src/lib/format.ts` (`formatPrice`, `formatDateTime`, `STATUS_LABEL`).
- **Status: Verified** through `localhost:3000`: categories → 200; `/auth/me` with no cookie → 401; login → 200 and the `token` cookie is stored for **localhost:3000** (the frontend origin); `/auth/me` with that cookie → 200. `tsc --noEmit` passed.
- **How to explain it:** "The browser only ever talks to the frontend's own origin. Next.js rewrites `/api/*` to the Express server, so the httpOnly auth cookie is first-party and survives deployment on two different domains. Every call goes through one `api()` function that unwraps `{ success, data }` and turns failures into an `ApiError` with a status code. Money arrives as strings and is only formatted for display, never calculated on the client."

### B-1 — Add `GET /api/orders` (backend integration fix)  (2026-12-14)
- **Goal:** Let the My Orders page (PRD §7.9) list a customer's own orders with pagination.
- **Decision & why:** The service `listOrders` and `ordersQuerySchema` already existed but were never connected. We reused them and added only a controller and a route, which keeps the change as small and low-risk as possible.
- **Approved by user:** yes (2026-12-14).
- **Files:** `backend/src/controllers/order.controller.ts` (new `listOrders`), `backend/src/routes/order.routes.ts` (`GET /` with `validate(ordersQuerySchema, "query")`).
- **Status:** **Verified** (2026-12-14) against local Postgres, with two test customers: empty list → 200; after an order → 1 item with `_count.order_items: 2`; customer B sees nothing (isolation); `limit=100` → 400; an out-of-range page → empty. The first attempt failed because Postgres was stopped (`ECONNREFUSED` → 500).
- **Side finding:** money arrives as `"99"`, not `"99.00"`, so the frontend needs a shared price formatter.
- **Test data left in the local DB:** users `b1-test-a-*@example.com` / `b1-test-b-*@example.com`, order `BRG-20261214-0001`.
- **Debugging lesson:** A 401 on `GET /api/orders` without a cookie proves nothing about the new route, because `router.use(authenticate)` returns 401 for *any* path under `/api/orders`. A meaningful test needs a logged-in customer: expect 200 with `{ items, pagination }`, and expect 400 for `limit=100`.
- **How to explain it:** "The query logic already existed in the service layer, but no URL pointed to it. I added a thin controller that reads the authenticated user's id from `res.locals.user` and the validated page and limit from `res.locals.validateData`, then registered `GET /` behind the existing customer-only middleware. Ownership is enforced in the query itself (`where: { user_id }`), so a customer can never list someone else's orders."
- **Pending:** runtime test → commit as `fix(orders): expose customer order list endpoint`.

---

## Backend integration findings

| Date | Endpoint | Finding | Action | Approved? |
|---|---|---|---|---|
| 2026-12-14 | `GET /api/orders` | No route; `listOrders` service unused | Added controller + route | Yes |

---

## Learning log

Concepts the user has shown they understand (not just been told about).

| Date | Concept | Evidence |
|---|---|---|
| 2026-12-14 | 404 vs 403 for ownership failures | Gave the "resource doesn't exist" reading; taught the enumeration / information-hiding reason |
