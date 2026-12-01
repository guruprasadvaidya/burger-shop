# Burger Shop API Contract

**Base URL:** `/api`  
**Format:** JSON  
**Source:** Burger Shop PRD v1.0, Section 9

## 1. Common API conventions

### Success response

```json
{
  "success": true,
  "data": {}
}
```

### Error response

```json
{
  "success": false,
  "message": "Error message"
}
```

Validation errors additionally contain an `errors` array.

### Authentication

Protected endpoints require:

```http
Authorization: Bearer <token>
```

Alternatively, authentication can use a cookie.

| Role | Access |
|---|---|
| Public | No authentication |
| Customer | Logged-in customer |
| Admin | Logged-in admin |

## 2. Authentication APIs

### POST /auth/signup

- Auth: Public
- Body:
  - `name`
  - `email`
  - `phone`
  - `password`
- Success: Creates a CUSTOMER account and returns token and user.
- Errors: 400 validation failure, 409 duplicate email.

### POST /auth/login

- Auth: Public
- Body:
  - `email`
  - `password`
- Success: Returns token and user (`id`, `name`, `role`).
- Errors: 400 validation failure, 401 invalid credentials.

### GET /auth/me

- Auth: Customer / Admin
- Body: None.
- Success: Returns the logged-in user.
- Errors: 401 unauthenticated.

### POST /auth/logout

- Auth: Customer / Admin
- Body: None.
- Success: Clears authentication cookie if cookie-based authentication is used.
- Errors: 401 unauthenticated.

## 3. Menu APIs

All menu read endpoints are public.

### GET /menu/categories

- Auth: Public
- Query parameters: None specified.
- Success: Returns all categories.

### GET /menu/items

- Auth: Public
- Query parameters:
  - `category`
  - `search`
  - `featured`
  - `page`
  - `limit`
- Success: Returns menu items with category name.

### GET /menu/items/:id

- Auth: Public
- Path parameter: `id`
- Success: Returns a single menu item.
- Errors: 404 item not found.

## 4. Cart APIs

All cart endpoints require Customer authentication.

### GET /cart

- Auth: Customer
- Success:
  - Cart items: name, price, image, quantity, line total.
  - Totals: subtotal, delivery fee, tax, total.
  - Automatically creates a cart if none exists.

### POST /cart/items

- Auth: Customer
- Body:
  - `menuItemId`
  - `quantity`
- Behaviour:
  - Adds an item to the cart.
  - If the item already exists, increases its quantity.
  - Rejects unavailable items.
  - Maximum quantity per item: 10.
- Errors: 400 unavailable item or invalid quantity.

### PATCH /cart/items/:itemId

- Auth: Customer
- Path parameter: `itemId`
- Body:
  - `quantity`
- Behaviour: Updates quantity. Quantity 0 removes the row.
- Errors: 400 invalid quantity.

### DELETE /cart/items/:itemId

- Auth: Customer
- Path parameter: `itemId`
- Behaviour: Removes one cart item.

### DELETE /cart

- Auth: Customer
- Behaviour: Clears the entire cart.

## 5. Address APIs

All address endpoints require Customer authentication.

### GET /addresses

- Auth: Customer
- Success: Returns the user's saved addresses.

### POST /addresses

- Auth: Customer
- Body:
  - `fullName`
  - `phone`
  - `line1`
  - `landmark`
  - `city`
  - `pincode`
  - `isDefault`
- Success: Creates an address.

### PUT /addresses/:id

- Auth: Customer
- Path parameter: `id`
- Behaviour: Updates the specified user's own address.
- Request body: Requires implementation decision. Exact update payload is not specified in Section 9.

### DELETE /addresses/:id

- Auth: Customer
- Path parameter: `id`
- Behaviour: Deletes the specified user's own address.

## 6. Order APIs

All customer order endpoints require Customer authentication.

### POST /orders

- Auth: Customer
- Body:
  - `addressId` (or inline address)
  - `note`
  - `paymentMethod` (`COD`)
- Behaviour:
  1. Reads the customer's cart.
  2. Rechecks menu item availability.
  3. Recalculates prices on the server.
  4. Creates the order.
  5. Creates order items.
  6. Records order status history.
  7. Clears the cart.
  8. Executes all database operations in one transaction.
- Success: Returns the created order.
- Errors: 400 if cart is empty or a business rule fails.

### GET /orders

- Auth: Customer
- Query parameters: Pagination (exact parameter names and format require implementation decision).
- Success: Returns the customer's own orders, newest first, with pagination.

### GET /orders/:id

- Auth: Customer
- Path parameter: `id`
- Success: Returns order detail with items, address and status history.
- Errors: 403 or 404 if the order does not belong to the customer or cannot be found.

### PATCH /orders/:id/cancel

- Auth: Customer
- Path parameter: `id`
- Behaviour: Cancels an order only when its status is PLACED.
- Errors: 400 if cancellation is not permitted.

## 7. Admin APIs

All admin endpoints require Admin authentication.

### GET /admin/orders

- Auth: Admin
- Query parameters:
  - `status`
  - `date`
  - Pagination (exact parameter names and format require implementation decision).
- Success: Returns all orders with filtering and pagination.

### GET /admin/orders/:id

- Auth: Admin
- Path parameter: `id`
- Success: Returns full order details with customer information.

### PATCH /admin/orders/:id/status

- Auth: Admin
- Path parameter: `id`
- Body:
  - `status`
- Behaviour:
  - Changes order status.
  - Must follow permitted transitions in PRD Section 10.
  - Records every change in order_status_history.
- Errors: 400 for invalid status transitions.

### POST /admin/menu/items

- Auth: Admin
- Behaviour: Creates a menu item.
- Request body: Exact fields require implementation decision. The PRD's frontend menu management description identifies name, description, price, category, image URL and veg flag.

### PUT /admin/menu/items/:id

- Auth: Admin
- Path parameter: `id`
- Behaviour: Updates a menu item.
- Request body: Requires implementation decision.

### PATCH /admin/menu/items/:id/availability

- Auth: Admin
- Path parameter: `id`
- Body:
  - `isAvailable`
- Behaviour: Updates menu item availability.

### DELETE /admin/menu/items/:id

- Auth: Admin
- Path parameter: `id`
- Behaviour: Deletes a menu item.
- Note: If the item is used in orders, deletion or soft deletion is permitted by the PRD. Exact strategy requires implementation decision.

## 8. HTTP status codes

| Code | Meaning | Usage |
|---|---|---|
| 200 | OK | Successful request |
| 201 | Created | Resource created |
| 400 | Bad Request | Validation or business rule failure |
| 401 | Unauthorized | Missing or invalid authentication |
| 403 | Forbidden | Wrong role or resource ownership failure |
| 404 | Not Found | Resource does not exist |
| 409 | Conflict | Duplicate email |
| 500 | Server Error | Unexpected server error |

The exact success status for each individual endpoint requires implementation confirmation.

Server errors must never expose stack traces or secrets.

## 9. Global business rules affecting APIs

1. All prices are calculated on the server.
2. Subtotal = sum of item price × quantity.
3. Delivery fee = ₹30; free when subtotal is ₹500 or more.
4. Tax = 5% of subtotal, rounded to two decimal places.
5. Total = subtotal + delivery fee + tax.
6. Minimum order subtotal = ₹100.
7. Quantity per item = 1–10.
8. Customers can access only their own cart, addresses and orders.
9. Customers can cancel only orders with PLACED status.
10. Admin status transitions must follow PRD Section 10.
11. Every order status change must be recorded in order_status_history.
12. Order items preserve historical name and price snapshots.
13. Order address must preserve its purchase-time snapshot.
14. Email must be unique and stored lowercase.

## 10. Implementation decisions still required

The following details are not completely specified by the PRD API contract:

| Area | Decision required |
|---|---|
| Authentication | Cookie-based or Bearer-token-based implementation |
| Logout | Exact behaviour for Bearer-token authentication |
| Address update | PUT request body |
| Order listing | Exact pagination parameter names |
| Admin order listing | Exact date filter format |
| Menu create/update | Exact request and response fields |
| Menu deletion | Hard delete vs soft delete for referenced items |
| Responses | Exact JSON structure for individual resources |
| HTTP status | Success status mapping per endpoint |

These decisions must be reviewed and recorded in `decisions.md`.

---

**Source of truth:** Burger Shop PRD v1.0, Sections 9 and 10. This document does not override the PRD.