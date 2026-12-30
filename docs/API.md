# API Documentation — ChopWase AI

Base URL: `/api/v1`

## Authentication (`/auth`)

### POST `/auth/login`
Authenticate user with email and password.
- **Request Body:** `LoginRequest` (`email`, `password`)
- **Response:** `AuthResponse` (`user`, `token` with `access_token`, `refresh_token`, `expires_in`)

### POST `/auth/refresh`
Refresh access token.
- **Request Body:** `RefreshRequest` (`refresh_token`)
- **Response:** New access token and expiry.

### GET `/auth/me`
Get current authenticated user profile and authorized `kitchen_ids`.
- **Headers:** `Authorization: Bearer <access_token>`
- **Response:** `MeResponse`

### POST `/auth/logout`
Logout current session.
- **Status:** `204 No Content`

---

## Catalogue (`/catalogue`)

### GET `/catalogue/products`
List all active vegetables and base units.
- **Response:** List of `ProductOut`

### GET `/catalogue/cut-options`
List all available cut types (Dice, Slices, Julienne, Batons, Custom size, Chopped, Grated, Peeled).
- **Response:** List of `CutOptionOut`

### GET `/catalogue/kitchens/{kitchen_id}/catalogue`
Get kitchen-specific product availability, compatible cuts, and prices.
- **Response:** `CatalogueResponse`

---

## Orders & Cart (`/orders`)

### POST `/orders/cart/validate`
Validate cart items against kitchen stock/compatibility and calculate server-side pricing.
- **Request Body:** `CartValidateRequest` (`kitchen_id`, `items`)
- **Response:** `CartValidateResponse`

### POST `/orders`
Create an order and assign it to an eligible kitchen deterministically. Supports idempotency via `idempotency_key`.
- **Headers:** `Authorization: Bearer <access_token>`
- **Request Body:** `OrderCreateRequest` (`idempotency_key`, `items`)
- **Response:** `OrderOut`

### GET `/orders/my`
List orders placed by the current customer.
- **Headers:** `Authorization: Bearer <access_token>`
- **Response:** List of `OrderOut`

### GET `/orders/kitchen/{kitchen_id}`
List orders assigned to a specific kitchen (requires staff membership or admin role).
- **Headers:** `Authorization: Bearer <access_token>`
- **Response:** List of `OrderOut`

---

## Admin (`/admin`)

### POST `/admin/kitchens`
Create a new kitchen.
- **Headers:** `Authorization: Bearer <access_token>` (Admin only)
- **Request Body:** `KitchenCreate` (`name`, `address`, `status`)
- **Response:** `KitchenOut`

### GET `/admin/kitchens`
List all kitchens.
- **Headers:** `Authorization: Bearer <access_token>` (Admin only)
- **Response:** List of `KitchenOut`

### POST `/admin/memberships`
Assign staff to a kitchen.
- **Headers:** `Authorization: Bearer <access_token>` (Admin only)
- **Request Body:** `MembershipCreate` (`user_id`, `kitchen_id`, `membership_role`)
- **Response:** Status message

### GET `/admin/audit-logs`
View system audit trail.
- **Headers:** `Authorization: Bearer <access_token>` (Admin only)
- **Response:** List of `AuditOut`
