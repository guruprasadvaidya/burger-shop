# PRD: Burger Shop Ordering App

> Text version of `Burger_Shop_PRD Assignment.docx` (repo root), converted 2026-12-14.
> Content is faithful to the original. Engineering notes about conflicts with the implementation
> are kept separately in `CLAUDE.md` §6 ("PRD vs implementation"). Do not edit requirements here.

**Intern Learning Assignment | Next.js + Node/Express + PostgreSQL | Version 1.0**

## 1. Overview
Build a simple online burger shop. A customer browses the menu, adds burgers to a cart, places an order with a delivery address, and tracks the order until it is delivered. The shop admin sees incoming orders and moves them through statuses (Placed, Preparing, Out for Delivery, Delivered).

This is a learning project. Priority is clean structure, correct API design, and a working end-to-end flow, not visual polish. Suggested duration: 3 weeks.

## 2. Goals and Learning Outcomes
By the end the intern should be able to:
- Design a relational schema in PostgreSQL with foreign keys and joins
- Build a REST API in Express with routing, controllers, validation, and error handling
- Implement JWT authentication and role based authorization (customer vs admin)
- Build Next.js pages, dynamic routes, and call APIs from the frontend
- Manage client state (cart) and server state (orders)
- Understand an order lifecycle and why price must be calculated on the server

## 3. Scope
**In scope**
- Signup / login (customer), admin login
- Menu browsing with categories
- Cart (add, update quantity, remove, clear)
- Checkout with delivery address and Cash on Delivery payment
- Order placement, order history, order detail with status tracking
- Admin: manage menu items, view all orders, update order status

**Out of scope (do not build)**
- Online payment gateway, coupons, reviews, live map tracking
- Delivery partner app, push notifications, multi-branch support

## 4. User Roles
| Role | Capabilities |
|---|---|
| Guest | View home and menu only. Must log in to add to cart or order |
| Customer | Everything a guest can, plus cart, checkout, orders, profile |
| Admin | Manage menu items, view all orders, change order status |

## 5. Tech and Architecture
- **Frontend:** Next.js (App Router), React hooks, fetch or axios, CSS Modules or Tailwind
- **Backend:** Node.js, Express, pg (or Prisma/Sequelize if mentor allows), jsonwebtoken, bcrypt, zod or express-validator, cors, dotenv
- **Database:** PostgreSQL
- **Auth:** JWT stored in an httpOnly cookie (preferred) or localStorage (acceptable for learning). Passwords hashed with bcrypt
- **Flow:** Next.js page calls Express REST API, Express queries Postgres, returns JSON
- **Suggested backend folder structure:** `src/` containing `routes/`, `controllers/`, `middlewares/` (auth, role check, error handler, validate), `db/` (connection, schema.sql, seed.sql), `utils/`, `app.js`, `server.js`
- **Suggested frontend structure (App Router):** `app/` containing `page.js`, `menu/`, `cart/`, `checkout/`, `orders/`, `login/`, `signup/`, `admin/`; plus `components/`, `lib/api.js`, `context/` (AuthContext, CartContext)

## 6. Main User Flow
1. Customer signs up or logs in
2. Opens Menu, filters by category, views a burger
3. Adds burger(s) with quantity to cart
4. Opens Cart, edits quantities, sees subtotal, delivery fee, tax, total
5. Goes to Checkout, enters or selects delivery address, confirms Cash on Delivery
6. Order is placed, confirmation page shows order number
7. Customer opens My Orders and sees live status (refresh or polling every 15 seconds)
8. Admin sees the new order, moves status: PLACED, PREPARING, OUT_FOR_DELIVERY, DELIVERED
9. Customer can cancel only while status is PLACED

## 7. Screens (Frontend Pages)
For every screen: route, purpose, what is shown, user actions, APIs used.

### 7.1 Home Page
- **Route:** `/`
- **Purpose:** Landing page of the shop
- **UI:** Hero banner, shop name, Order Now button, 3 to 4 featured burgers, navbar (Logo, Menu, Cart with item count, Login/Profile)
- **Actions:** Click Order Now goes to `/menu`; click a featured burger goes to its detail
- **APIs:** `GET /api/menu/items?featured=true`

### 7.2 Signup Page
- **Route:** `/signup`
- **UI:** Form with name, email, phone, password, confirm password
- **Validation:** All required, valid email, phone 10 digits, password min 6 characters, passwords match
- **Actions:** Submit creates account, auto login, redirect to `/menu`
- **APIs:** `POST /api/auth/signup`

### 7.3 Login Page
- **Route:** `/login`
- **UI:** Email and password form, link to signup, error message for wrong credentials
- **Actions:** Submit logs in. Customer redirects to `/menu`, admin redirects to `/admin/orders`
- **APIs:** `POST /api/auth/login`

### 7.4 Menu Page
- **Route:** `/menu`
- **UI:** Category tabs (Burgers, Sides, Drinks, Combos), grid of item cards (image, name, short description, price, veg/non-veg tag, Add to Cart button). Unavailable items show Sold Out and a disabled button
- **Actions:** Filter by category, search by name, add to cart (if not logged in, redirect to login)
- **APIs:** `GET /api/menu/categories`, `GET /api/menu/items?category=&search=`, `POST /api/cart/items`

### 7.5 Item Detail Page
- **Route:** `/menu/[id]`
- **UI:** Large image, name, description, price, quantity selector (1 to 10), Add to Cart
- **APIs:** `GET /api/menu/items/:id`, `POST /api/cart/items`

### 7.6 Cart Page
- **Route:** `/cart` (login required)
- **UI:** List of cart rows (image, name, unit price, quantity stepper plus/minus, line total, remove icon). Summary box: Subtotal, Delivery Fee (flat 30), Tax (5% of subtotal), Grand Total. Empty cart state with link to menu. Buttons: Clear Cart, Proceed to Checkout
- **Actions:** Change quantity (quantity 0 removes item), remove item, clear cart
- **APIs:** `GET /api/cart`, `PATCH /api/cart/items/:itemId`, `DELETE /api/cart/items/:itemId`, `DELETE /api/cart`

### 7.7 Checkout Page
- **Route:** `/checkout` (login required, cart must not be empty)
- **UI:** Left: delivery address form (full name, phone, address line, landmark, city, pincode) with a list of saved addresses to pick from, plus Save this address checkbox. Right: order summary (read only) and payment method (Cash on Delivery only). Optional note to restaurant. Place Order button
- **Validation:** All address fields required except landmark; pincode 6 digits
- **Actions:** Place Order calls API, on success redirect to `/orders/[id]/success`
- **APIs:** `GET /api/addresses`, `POST /api/addresses`, `POST /api/orders`

### 7.8 Order Success Page
- **Route:** `/orders/[id]/success`
- **UI:** Thank you message, order number, total, estimated delivery time (45 minutes), buttons: Track Order, Back to Menu
- **APIs:** `GET /api/orders/:id`

### 7.9 My Orders Page
- **Route:** `/orders`
- **UI:** List of past orders (order number, date, total, status badge, item count). Click opens detail
- **APIs:** `GET /api/orders`

### 7.10 Order Detail and Tracking Page
- **Route:** `/orders/[id]`
- **UI:** Status timeline (Placed, Preparing, Out for Delivery, Delivered), items with quantity and price, price breakdown, delivery address, Cancel Order button visible only when status is PLACED
- **Actions:** Cancel order, auto refresh every 15 seconds
- **APIs:** `GET /api/orders/:id`, `PATCH /api/orders/:id/cancel`

### 7.11 Admin: Orders Dashboard
- **Route:** `/admin/orders` (admin only)
- **UI:** Table of all orders (order no, customer name, phone, total, status, time). Filter by status, tabs for Active and Completed. Row click opens detail with a status dropdown or next-step button
- **Actions:** Move order to the next status
- **APIs:** `GET /api/admin/orders?status=`, `GET /api/admin/orders/:id`, `PATCH /api/admin/orders/:id/status`

### 7.12 Admin: Menu Management
- **Route:** `/admin/menu` (admin only)
- **UI:** Table of items with Edit, Delete, and an Available toggle. Add New Item form (name, description, price, category, image URL, veg flag)
- **APIs:** `GET /api/menu/items`, `POST /api/admin/menu/items`, `PUT /api/admin/menu/items/:id`, `PATCH /api/admin/menu/items/:id/availability`, `DELETE /api/admin/menu/items/:id`

### 7.13 Navbar and Shared Behaviour
- Navbar shows cart count for logged in customer; Logout clears token
- Route protection: guests are redirected to `/login` for `/cart`, `/checkout`, `/orders`; non-admins get a 403 page on `/admin/*`
- Every page handles three states: loading, error, empty

## 8. Database Design (PostgreSQL)
- **users:** id (serial PK), name, email (unique), phone, password_hash, role ('CUSTOMER' or 'ADMIN', default CUSTOMER), created_at
- **categories:** id PK, name (unique), sort_order
- **menu_items:** id PK, category_id FK to categories, name, description, price (numeric 10,2), image_url, is_veg (boolean), is_available (boolean default true), is_featured (boolean default false), created_at
- **addresses:** id PK, user_id FK to users, full_name, phone, line1, landmark, city, pincode, is_default
- **carts:** id PK, user_id FK to users (unique, one cart per user), updated_at
- **cart_items:** id PK, cart_id FK to carts (on delete cascade), menu_item_id FK to menu_items, quantity (int, check > 0). Unique constraint on (cart_id, menu_item_id)
- **orders:** id PK, order_number (unique, e.g. BRG-20261120-0001), user_id FK, address_snapshot (JSONB copy of the address at order time), subtotal, delivery_fee, tax, total, payment_method ('COD'), status ('PLACED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'), note, created_at, updated_at
- **order_items:** id PK, order_id FK to orders (on delete cascade), menu_item_id FK, name_snapshot, price_snapshot, quantity, line_total
- **order_status_history:** id PK, order_id FK, status, changed_by FK to users, changed_at

**Why snapshots?** If the admin changes a burger price later, old orders must not change. The intern should explain this in the README.

**Deliverables for DB:** schema.sql and seed.sql (1 admin user, 4 categories, at least 12 menu items).

## 9. API Specification
Base URL: `/api`. All responses are JSON. Success shape: `success: true` and `data`. Error shape: `success: false` and `message` (plus `errors` array for validation). Protected routes need the header `Authorization: Bearer <token>` (or the cookie).

### 9.1 Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | /auth/signup | Public | Body: name, email, phone, password. Creates CUSTOMER, returns token and user. 409 if email exists |
| POST | /auth/login | Public | Body: email, password. Returns token and user (id, name, role). 401 if invalid |
| GET | /auth/me | Customer/Admin | Returns the logged in user |
| POST | /auth/logout | Customer/Admin | Clears cookie (if cookie based) |

### 9.2 Menu (public read)
| Method | Endpoint | Description |
|---|---|---|
| GET | /menu/categories | List all categories |
| GET | /menu/items | Query params: category, search, featured, page, limit. Returns items with category name |
| GET | /menu/items/:id | Single item. 404 if not found |

### 9.3 Cart (customer only)
| Method | Endpoint | Description |
|---|---|---|
| GET | /cart | Returns items (name, price, image, quantity, line total) and totals: subtotal, delivery fee, tax, total. Auto creates cart if none |
| POST | /cart/items | Body: menuItemId, quantity. If item already in cart, increase quantity. Rejects unavailable items (400). Max 10 per item |
| PATCH | /cart/items/:itemId | Body: quantity. Quantity 0 removes the row |
| DELETE | /cart/items/:itemId | Remove one item |
| DELETE | /cart | Clear the whole cart |

### 9.4 Addresses (customer only)
| Method | Endpoint | Description |
|---|---|---|
| GET | /addresses | List user addresses |
| POST | /addresses | Body: fullName, phone, line1, landmark, city, pincode, isDefault |
| PUT | /addresses/:id | Update own address only |
| DELETE | /addresses/:id | Delete own address only |

### 9.5 Orders (customer only)
| Method | Endpoint | Description |
|---|---|---|
| POST | /orders | Body: addressId (or inline address), note, paymentMethod ('COD'). Server reads the cart, re-checks availability, recalculates prices, creates order plus order_items plus status history in one DB transaction, then clears the cart. Returns the order. 400 if cart empty |
| GET | /orders | Own orders, newest first, with pagination |
| GET | /orders/:id | Order detail with items, address, status history. 403/404 if not own order |
| PATCH | /orders/:id/cancel | Allowed only if status is PLACED, else 400 |

### 9.6 Admin (admin only)
| Method | Endpoint | Description |
|---|---|---|
| GET | /admin/orders | All orders. Filter status, date, pagination |
| GET | /admin/orders/:id | Full order with customer info |
| PATCH | /admin/orders/:id/status | Body: status. Must follow allowed transitions (section 10) |
| POST | /admin/menu/items | Create item |
| PUT | /admin/menu/items/:id | Update item |
| PATCH | /admin/menu/items/:id/availability | Body: isAvailable |
| DELETE | /admin/menu/items/:id | Delete (or soft delete if item is used in orders) |
| GET | /admin/stats | (Bonus) Today's order count, revenue, orders by status |

### 9.7 HTTP Status Codes to Use
200 OK, 201 Created, 400 Bad Request (validation or rule failure), 401 Unauthorized (no or bad token), 403 Forbidden (wrong role or not owner), 404 Not Found, 409 Conflict (duplicate email), 500 Server Error (via global error handler, never leak stack traces).

## 10. Business Rules
**Price calculation (done on the server only)**
- Subtotal = sum of price × quantity
- Delivery fee = flat 30 (free if subtotal is 500 or more)
- Tax = 5% of subtotal, rounded to 2 decimals
- Total = subtotal + delivery fee + tax
- Never trust prices sent from the frontend

**Order status transitions**
| From | Allowed next |
|---|---|
| PLACED | PREPARING, CANCELLED |
| PREPARING | OUT_FOR_DELIVERY |
| OUT_FOR_DELIVERY | DELIVERED |
| DELIVERED / CANCELLED | None (final) |

- Customer can cancel only from PLACED
- Admin cannot skip steps (PLACED directly to DELIVERED is rejected)
- Every change writes a row to order_status_history

**Other rules**
- Minimum order subtotal: 100
- Quantity per item: 1 to 10
- Customers can only see their own cart, addresses, and orders
- Email is unique and stored lowercase

## 11. Non-Functional Requirements
- **Security:** bcrypt hashing, JWT expiry 7 days, parameterized SQL queries (no string concatenation, to prevent SQL injection), CORS limited to frontend URL, secrets in .env (never committed)
- **Validation:** Every request body validated on the backend; frontend validation is only for user convenience
- **Code quality:** Controller / service / route separation, meaningful names, ESLint and Prettier, no console.log in final code
- **Responsive:** Works on mobile and desktop widths
- **Performance:** Menu list API responds under 500 ms with seed data; add DB indexes on orders.user_id, orders.status, menu_items.category_id
- **Docs:** README with setup steps, env variable list, how to run seed, and API list (Postman collection is a plus)

## 12. Weekly Plan
**Week 1: Backend foundation**
- Day 1-2: Project setup, Postgres schema, seed data, DB connection
- Day 3-4: Auth APIs (signup, login, me), auth and role middleware
- Day 5: Menu APIs (public read plus admin CRUD), test in Postman

**Week 2: Cart, orders, and customer UI**
- Day 1-2: Cart APIs, address APIs
- Day 3: Order placement with transaction, order list and detail, cancel
- Day 4-5: Next.js setup, Home, Signup, Login, Menu, Item Detail, AuthContext

**Week 3: Remaining UI, admin, polish**
- Day 1-2: Cart page, Checkout, Order Success, My Orders, Order Detail
- Day 3: Admin orders dashboard and status updates
- Day 4: Admin menu management
- Day 5: Bug fixing, error and loading states, README, demo

## 13. Acceptance Criteria (Definition of Done)
1. A new user can sign up, add 3 different burgers to the cart, change quantities, and see correct totals
2. Placing an order creates the order, copies cart items into order items, and empties the cart
3. Changing a menu price after ordering does not change old orders
4. Customer cannot open another user's order (gets 403 or 404)
5. Non-admin calling any /admin API gets 403
6. Admin can move an order through all statuses; invalid jumps are rejected
7. Customer sees updated status within 15 seconds without a manual reload
8. Cancel works only in PLACED status
9. Invalid input shows a clear error message on screen
10. App runs from a fresh clone using only the README steps

## 14. Evaluation Rubric (100 marks)
| Area | Marks |
|---|---|
| Database design and SQL quality | 15 |
| API design, validation, error handling | 20 |
| Auth and authorization | 10 |
| Cart and order logic (transaction, calculation) | 15 |
| Frontend screens and working flow | 20 |
| Code structure and cleanliness | 10 |
| Git usage (small meaningful commits, branches) | 5 |
| README and demo | 5 |

## 15. Bonus (Optional)
- Pagination and sorting on menu and orders
- Image upload for menu items
- Admin stats dashboard
- Reorder button on past orders
- Unit tests for price calculation and status transition logic (Jest)
- Docker Compose for Postgres
- Deploy frontend on Vercel and backend on Render with a hosted Postgres

## 16. Submission
- Two folders (or repos): frontend and backend
- schema.sql, seed.sql, .env.example, README
- Short demo video (3 to 5 minutes) showing the full customer and admin flow
- Mentor review on Friday of each week; intern explains one design decision per review
