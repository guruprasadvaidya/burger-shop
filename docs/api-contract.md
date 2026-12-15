# Burger Shop — Verified API Contract

> **Verification level:** SOURCE-VERIFIED on 2026-12-14 by reading backend code at commit `62b6963`
> (routes, middlewares, schemas, controllers, services, Prisma schema).
> **Not yet runtime-verified.** Each endpoint moves to RUNTIME-VERIFIED only after it is exercised
> in Thunder Client (or by the frontend) and the real response is checked against this file.
> Record runtime checks in the table in section 10.
>
> This file supersedes `backend/docs/api-contract.md` for frontend integration. That older file
> was written from the PRD **before** implementation and is wrong in several places (see section 9).
>
> **Rule:** if code and this file disagree, the code wins. Fix this file, and note the change in
> `docs/FRONTEND_PROGRESS.md`.

---

## 1. Base URL, transport, CORS

| Item | Value | Source |
|---|---|---|
| Base URL | `http://localhost:<PORT>/api`, where `PORT` comes from `backend/.env` (falls back to `8000`) | `backend/src/index.ts` |
| Body format | JSON (`express.json()`) | `index.ts` |
| CORS origin | Exactly `process.env.FRONTEND_URL`, with `credentials: true` | `index.ts` |
| Health check | `GET /` returns `{ success: true, message: "Burger Shop API is running successfully" }` | `index.ts` |

**Frontend consequence:** every request that needs auth must send cookies:
`fetch(url, { credentials: "include" })`. `FRONTEND_URL` must exactly match the browser origin
(for example, `http://localhost:3000`, with no trailing slash).

---

## 2. Authentication model (cookie-only)

- On signup or login, the server sets an **`httpOnly` cookie named `token`** that holds a JWT.
  - Cookie options: `httpOnly: true`, `sameSite: "lax"`, `secure: NODE_ENV === "production"`, `maxAge` 7 days.
  - JWT payload: `{ userId, role }`, signed with `JWT_SECRET`, expires in `7d`.
- **The token is NOT returned in the response body.** JavaScript cannot read it, by design.
- **`Authorization: Bearer` is NOT supported.** `authenticate` reads only `req.cookies.token`.
- On every protected request, `authenticate` verifies the JWT, then **re-loads the user from the DB**
  (`id, name, email, role`). The role used for authorization comes from the DB, not from the token.
- `authorize(role)` does an exact role match. **An ADMIN cannot use CUSTOMER routes** (cart, addresses,
  orders); these return 403 for an admin.

### Auth-related errors (all `{ success: false, message }`)

| Situation | Status | message |
|---|---|---|
| No `token` cookie | 401 | `unauthorized request` |
| Malformed or bad-signature JWT | 401 | `Invalid token` |
| Expired JWT | 401 | `Token expired` |
| JWT valid but user deleted | 401 | `User not found` |
| Wrong role | 403 | `Forbidden: You do not have permission to access this resource.` |

---

## 3. Response envelope

Success:
```json
{ "success": true, "message": "<string>", "data": <payload> }
```
- `message` is present on every success response that the code shows.
- `data` is **absent** (not `null`) on `POST /auth/logout` and `DELETE /addresses/:id`.

Error (from `error.middleware.ts`):
```json
{ "success": false, "message": "<string>" }
```
- **There is no `errors` array and no field-level detail.** Every Zod failure becomes a single 400
  with a generic message, so the frontend must validate forms itself to show field errors.
- Validation messages differ in case and wording by route:
  - generic `validate()` middleware: `invalid request data` (lowercase)
  - admin order status / admin menu PUT and PATCH: `Invalid request data`
  - cart PATCH: `Invalid cart item update data`
- Unknown errors return `500` with `Internal server error`. Stack traces are not exposed.

---

## 4. Data-shape conventions (important for TypeScript types)

1. **Mixed casing.** Endpoints that return **raw Prisma rows use snake_case** (`image_url`,
   `is_available`, `order_number`, `full_name`, …). The **cart summary (`GET /cart`) uses camelCase**.
   **Request bodies are always camelCase.** Never "normalize" in your head: type exactly what comes back.
2. **Money values are JSON strings.**
   - Prisma `Decimal` columns (`price`, `subtotal`, `delivery_fee`, `tax`, `total`, `price_snapshot`,
     `line_total`) serialize as strings **with trailing zeros dropped**: **RUNTIME-VERIFIED** `"99"`, `"277"`,
     `"30"`, `"13.85"`. The frontend must format them for display (e.g. `₹99.00`) with one shared helper.
   - `GET /cart` money fields are strings fixed to 2 decimals (`.toFixed(2)`).
   - The frontend must never do float arithmetic on money for anything the server charges. Display only.
3. **Dates** are ISO strings (`created_at`, `changed_at`, `updated_at`).
4. **IDs** are integers. Route params are coerced from strings and must be ≤ 2147483647.
5. **Body numbers must be real JSON numbers.** `menuItemId`, `quantity`, `addressId`, `price`,
   `categoryId` use `z.number()` with **no coercion**, so `"3"` is rejected with a 400.

### Row shapes referenced below

`User` (varies by endpoint, see section 5)

`MenuItemRow`
```
id, category_id, name, description|null, price(Decimal str), image_url|null,
is_veg, is_available, is_featured, created_at
```

`CategoryRow`: `id, name, sort_order`

`AddressRow`
```
id, user_id, full_name, phone, line1, landmark|null, city, pincode, is_default, created_at
```

`OrderRow`
```
id, order_number ("BRG-YYYYMMDD-NNNN", IST date), user_id,
address_snapshot: { fullName, phone, line1, landmark|null, city, pincode }   <- camelCase JSON column
subtotal, delivery_fee, tax, total (Decimal str), payment_method ("COD"),
status, note|null, created_at, updated_at
```

`OrderItemRow`
```
id, order_id, menu_item_id|null, name_snapshot, price_snapshot(Decimal str), quantity, line_total(Decimal str)
```

`StatusHistoryRow`: `id, order_id, status, changed_by|null, changed_at`

Order statuses: `PLACED | PREPARING | OUT_FOR_DELIVERY | DELIVERED | CANCELLED`

---

## 5. Auth endpoints — `/api/auth`

### POST /auth/signup — Public
Body:
| field | rule |
|---|---|
| name | string, trimmed, 2–100 |
| email | valid email, trimmed, **lower-cased by the server** |
| phone | string, trimmed, 10–15 chars (length only, digits not enforced) |
| password | string, min 8 |

- **201** with `data: { user: { id, name, email, phone, role, created_at } }`, and sets the `token` cookie.
- The role is always `CUSTOMER` (DB default). There is no way to sign up as an admin.
- Errors: 400 validation, 409 `email already registered`.
- Note: the duplicate check is check-then-insert. A concurrent duplicate falls through to the DB unique
  constraint and comes back as **500**, not 409.

### POST /auth/login — Public
Body: `email` (lower-cased), `password` (min 8).
- **200** with `data: { user: { id, name, email, phone, role, created_at } }` (every user column except `password_hash`), and sets the cookie.
- Errors: 400 validation (note: a password under 8 chars fails validation, not auth), 401 `Invalid email or password`.

### GET /auth/me — Any logged-in user
- **200** with `data: { user: { id, name, email, role } }`. **There is no `phone` here**, unlike signup and login.
- Errors: the 401s from section 2.
- Frontend use: the source of truth for "who is logged in" (the cookie is unreadable from JS).

### POST /auth/logout — Any logged-in user
- **200** with `{ success, message: "User Logged Out Successfully" }` and no `data`. Clears the cookie.
- Requires a valid cookie. **If the session has already expired, logout returns 401**, so the frontend
  should treat 401 on logout as "already logged out".
- The JWT is not revoked on the server. A copied token stays valid until it expires (7d).

---

## 6. Menu endpoints — `/api/menu` (public)

### GET /menu/categories
- **200** with `data: CategoryRow[]`.
- **Not sorted by `sort_order`** (plain `findMany()`). Sort on the client if order matters.

### GET /menu/items
Query:
| param | rule |
|---|---|
| category | optional; **category NAME**, case-insensitive exact match (not an id) |
| search | optional; case-insensitive "contains" on item **name** only |
| featured | optional; only the strings `true` / `false` |
| page | int ≥ 1, default 1 |
| limit | int 1–50, default 10 |

- **200** with:
```
data: {
  items: (MenuItemRow & { categories: CategoryRow })[],   // ordered by id asc
  pagination: { currentPage, limit, totalItems, totalPages }
}
```
- **Includes unavailable items** (there is no `is_available` filter). The UI must show them as
  unavailable and disable "Add to cart".

### GET /menu/items/:id
- **200** with `data: MenuItemRow` (no `categories` include).
- Also returns unavailable items.
- Errors: 400 bad id, 404 `menu item not found`.

---

## 7. Customer endpoints (role CUSTOMER only)

### Cart — `/api/cart`

#### GET /cart
- Creates the cart row on first call (upsert).
- **200** with:
```
data: {
  items: [{ id /*cart_item id*/, menuItemId, name, price, image, quantity, lineTotal }],
  subtotal, deliveryFee, tax, total          // strings, 2 dp
}
```
- Totals use **current** menu prices (see business rules, section 8).
- Empty cart: everything is `"0.00"` (delivery is 0 when subtotal is 0).
- Unavailable items in the cart are still listed and counted, and **there is no availability flag** in this
  response. Checkout will reject them (see POST /orders).

#### POST /cart/items
Body: `{ menuItemId: int > 0, quantity: int 1–10 }`
- **Adds to the existing quantity** if the item is already in the cart.
- **200** (not 201) with `data` = the raw cart_items row:
  `{ id, cart_id, menu_item_id, quantity, menu_items: { name, price, image_url } }`.
  This is **not** the cart summary, so re-fetch `GET /cart` for totals.
- Errors: 400 validation, 404 `Menu item not found`, 400 `Menu item is currently unavailable`,
  400 `Maximum quantity per item is 10` (resulting quantity > 10).

#### PATCH /cart/items/:itemId
- `itemId` is the **cart item id** (`items[].id` from GET /cart), **not** the menu item id.
- Body: `{ quantity: int 0–10 }`. Quantity `0` deletes the row.
- **200** with `data` = updated row, or the deleted row when quantity is 0. The message differs:
  `Cart item updated successfully` / `Cart item removed successfully`.
- Errors: 400 `Invalid cart item update data`, 404 `Cart item not found`.

#### DELETE /cart/items/:itemId
- **200** with `data: { deletedCount: 1 }`. Errors: 404 `Cart item not found`.

#### DELETE /cart
- **200** with `data: { deletedCount: n }`.
- **404 `Cart not found`** if the user has never had a cart row (never called GET /cart or added an item).

### Addresses — `/api/addresses`

#### GET /addresses
- **200** with `data: AddressRow[]`, default first, then newest first.

#### POST /addresses
Body:
| field | rule |
|---|---|
| fullName | trimmed, min 2 |
| phone | trimmed, 10–15 chars |
| line1 | trimmed, min 1 |
| city | trimmed, min 1 |
| landmark | optional string |
| pincode | string of exactly 6 digits |
| isDefault | optional boolean, default false |

- **201** with `data: AddressRow`.
- The user's **first address is always made default**. Setting `isDefault: true` un-defaults the others (in one transaction).

#### PUT /addresses/:id
- Partial body: any subset of the POST fields, at least one key.
- **200** with `data: AddressRow`.
- `isDefault: false` is **ignored**. You can only make an address default, not un-default it.
- Errors: 400, 404 `Address not found` (also returned for another user's address).

#### DELETE /addresses/:id
- **200** with `{ success, message: "Address deleted successfully" }` and **no `data`**.
- If the deleted address was default, the newest remaining address becomes default.
- Errors: 404 `Address not found`.

### Orders — `/api/orders`

#### POST /orders
Body: **exactly one of**
- `{ addressId: int }`, which uses a saved address, **or**
- inline `{ fullName, phone, line1, city, pincode, landmark? }` (same rules as the address fields)

plus optional `note: string` and `paymentMethod: "COD"` (defaults to `"COD"`).
Sending both forms, or an incomplete inline address, returns 400 `invalid request data`.

The server, in one transaction (with a row lock on the cart and an advisory lock for the order number):
reads the cart, rejects unavailable items, recalculates prices, enforces the minimum order, snapshots the
address, creates the order, items and initial `PLACED` history, then empties the cart.

- **201** with `data: OrderRow & { order_items: OrderItemRow[], order_status_history: StatusHistoryRow[] }`.
- Errors: 400 `Cart is empty` / `Your cart is empty`, 400 `<item name> is currently unavailable`,
  400 `Minimum order value is ₹100`, 404 `Address not found`.
- The inline address is **not** saved to the address book.

#### GET /orders  (added 2026-12-14, fix B-1; RUNTIME-VERIFIED)
Query: `page` int ≥ 1 (default 1), `limit` int 1–50 (default 10).
- **200** with:
```
data: {
  items: (OrderRow & { _count: { order_items: number } })[],   // newest first; own orders only
  pagination: { currentPage, limit, totalItems, totalPages }
}
```
- `_count.order_items` is the number of order-item **rows** (distinct products), not the total quantity.
- `items` doesn't include `order_items` or history. Use `GET /orders/:id` for those.
- Errors: 400 `invalid request data` (e.g. `limit=100`), the 401s from section 2, 403 for admins.

#### GET /orders/:id
- **200** with `data: OrderRow & { order_items, order_status_history /* changed_at asc */ }`.
- Another user's order returns **404** (not 403), so its existence isn't leaked.

#### PATCH /orders/:id/cancel
- Only when status is `PLACED`. This is an atomic conditional update plus a `CANCELLED` history row.
- **200** with `data`, the same shape as GET /orders/:id.
- Errors: 404 `Order not found`, 400 `Only placed orders can be cancelled`.

---

## 8. Admin endpoints — `/api/admin` (role ADMIN only)

### GET /admin/orders
Query:
| param | rule |
|---|---|
| status | optional; one status or a **comma-separated list**, e.g. `PLACED,PREPARING` |
| date | optional; `YYYY-MM-DD`, interpreted as that **IST calendar day** |
| page / limit | as for the menu (default 1 / 10, max limit 50) |

- **200** with:
```
data: {
  items: (OrderRow & {
    users: { name, phone },
    order_items: { name_snapshot, quantity, price_snapshot, line_total }[]
  })[],                                   // newest first
  pagination: { currentPage, limit, totalItems, totalPages }
}
```

### GET /admin/orders/:id
- **200** with `data: OrderRow & { users: { name, email, phone }, order_items: OrderItemRow[],
  order_status_history: (StatusHistoryRow & { users: { name } | null })[] }`.
- Errors: 404 `Order not found`.

### PATCH /admin/orders/:id/status
Body: `{ status }`. Allowed transitions (`order-status.utils.ts`):

| from | allowed to |
|---|---|
| PLACED | PREPARING, CANCELLED |
| PREPARING | OUT_FOR_DELIVERY |
| OUT_FOR_DELIVERY | DELIVERED |
| DELIVERED, CANCELLED | (terminal) |

- **200** with `data: OrderRow & { order_items, order_status_history }`. A history row is written with `changed_by = adminId`.
- Errors: 400 `Invalid request data`, 404 `Order not found`, 400 `Invalid order status transition`,
  400 `Order status changed. Please try again.` (an optimistic-concurrency conflict: someone else changed it first).

### POST /admin/menu/items
Body (**all keys required**; `description` and `imageUrl` must be present but may be `null`):
| field | rule |
|---|---|
| name | string, min 3 |
| description | string or null |
| price | number > 0, ≤ 99999999.99, max 2 decimals |
| categoryId | int > 0, must exist |
| imageUrl | valid URL or null |
| isVeg | boolean |

- **201** with `data: MenuItemRow`. `is_available` defaults to true, `is_featured` to false.
- **`is_featured` cannot be set through any API.** It only comes from seed data or the DB.
- Errors: 400 `invalid request data`, 404 `category not found`.

### PUT /admin/menu/items/:id
- **Full replacement**, with the same body as POST (all keys required; this is not a partial update).
- **200** with `data: MenuItemRow`. Errors: 400 `Invalid request data`, 404 `Menu Item not found` / `Category not found`.

### PATCH /admin/menu/items/:id/availability
- Body: `{ isAvailable: boolean }`, returns **200** with `data: MenuItemRow`. Errors: 400, 404.

### DELETE /admin/menu/items/:id
- If the item appears in any order, it is **soft-deleted**: `is_available = false`, and the response is
  `200 { message: "Menu item marked as unavailable", data: MenuItemRow }`.
- Otherwise it is removed from all carts and **hard-deleted**: `200 { message: "Menu item deleted successfully", data: null }`.
- The UI must branch on the message or on `data === null`.

---

## 9. Where the old PRD-derived contract (`backend/docs/api-contract.md`) is wrong

| Old contract says | Actual code |
|---|---|
| Bearer token **or** cookie | Cookie only |
| Signup/login return the token | Token only in the httpOnly cookie, never in the body |
| Validation errors include `errors` array | No `errors` array, just a generic message |
| `GET /orders` exists with pagination | Was missing; routed on 2026-12-14 (B-1) |
| Ownership failure may be 403 | Ownership failure is 404 |
| Menu create/update fields TBD | Decided: see section 8 |
| Hard vs soft delete TBD | Soft if referenced by orders, else hard |
| Admin date filter format TBD | `YYYY-MM-DD`, IST day |
| Pagination names TBD | `page`, `limit` (max 50) |

---

## 10. Runtime verification log

Mark an endpoint RUNTIME-VERIFIED only after observing a real response. Note any difference from this doc.

| Endpoint | Verified on | By (Thunder Client / frontend) | Notes / discrepancies |
|---|---|---|---|
| POST /auth/signup | 2026-12-14 | PowerShell script | Matches. 201, `data.user` without token, cookie set |
| POST /cart/items | 2026-12-14 | PowerShell script | Matches. 200, raw row with `menu_items.price` `"99"` |
| POST /orders (inline address) | 2026-12-14 | PowerShell script | Matches. 201, `BRG-20261214-0001`; 2×99 + 79 = 277, delivery 30, tax 13.85, total 320.85 ✔ |
| GET /cart, PATCH/DELETE /cart/items/:itemId, DELETE /cart | 2026-12-14 | PowerShell via frontend proxy | Matches. 129 + 30 + 6.45 = 165.45 ✔; qty 11 → 400 `Invalid cart item update data`; qty 0 removes; deleting a missing item → 404; cart money fields have 2 decimals (`"129.00"`) |
| Admin orders list/detail/status | 2026-12-14 | PowerShell via frontend proxy | Matches. Comma-separated `status` + `date` work; PLACED → DELIVERED → 400 `Invalid order status transition`; detail includes `users.email` and history `users.name` |
| Admin menu POST/PUT/PATCH/DELETE | 2026-12-14 | PowerShell via frontend proxy | Matches. PUT with missing keys → 400 `Invalid request data`; hard delete → `data: null`; soft delete → `data` row with `is_available: false` |
| GET /orders | 2026-12-14 | PowerShell script | Matches. Empty list; 1 order with `_count.order_items: 2`; another user sees none; `limit=100` → 400; page beyond range → empty `items` |
