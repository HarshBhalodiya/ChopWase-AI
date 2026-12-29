# Phase 2: Authentication, Roles, Kitchen Memberships & Catalogue

**Academic Schedule:** Week 2  
**Deliverables:** Protected Role Interfaces, JWT Authentication, Multi-Kitchen Seed Data, Product & Cut Catalogue API  
**Primary Focus:** Implementing secure identity management, role-based access control (RBAC), and the foundational product/cut catalogue.

---

## 1. Product Requirements Document (PRD)

### 1.1 Problem & Vision
With the database schema in place, the platform must establish identity and access management. Users must log in securely, and the backend must cryptographically verify roles and kitchen memberships. Furthermore, the master vegetable catalogue and cut-type compatibility matrix must be seeded and queryable to drive the frontend catalogues.

### 1.2 Target Personas & Core Journeys
*   **Customer:** Signs up or logs in; sees a public vegetable catalogue with applicable cut options and prices.
*   **Kitchen Staff:** Logs in; system automatically resolves their assigned kitchen(s) and restricts data access accordingly.
*   **Admin:** Logs in; has permission to view and manage all users, kitchens, and catalogue items.

### 1.3 Scope Boundaries
*   **In Scope for Phase 2:**
    *   JWT-based authentication (login, refresh, logout).
    *   RBAC dependency injection in FastAPI (`RoleChecker`, `KitchenMembershipChecker`).
    *   Multi-kitchen seed data (2 kitchens, 3 staff accounts, 1 admin, 1 customer).
    *   Catalogue API: `GET /products`, `GET /cut-options`, `GET /kitchens/{id}/catalogue`.
    *   Frontend Auth state (Zustand/Context), Login UI, and protected route wrappers.
*   **Out of Scope for Phase 2:**
    *   Cart state management, order placement, or inventory deduction.
    *   Recipe intelligence workflows.

### 1.4 Success Criteria & Definition of Done
1.  User can log in and receive a valid JWT. Accessing protected routes without a token returns HTTP 401.
2.  A Kitchen Staff member attempting to access another kitchen's orders receives HTTP 403 Forbidden.
3.  Admin can successfully create a new kitchen and assign a staff member via API.
4.  Frontend renders the correct layout (`/customer/*`, `/kitchen/*`, `/admin/*`) based on decoded JWT claims.
5.  Catalogue API returns accurate product-cut compatibility (e.g., "Grated" cut is only returned for vegetables where it is compatible).

---

## 2. Functional Requirements (FR)

*   **FR-2.1 Authentication Flow:**
    *   `POST /auth/login`: Accepts email/password, returns `access_token` (JWT) and `refresh_token`.
    *   `GET /auth/me`: Returns current user profile, role, and authorized `kitchen_ids` list.
*   **FR-2.2 RBAC & Kitchen Isolation:**
    *   `kitchen_memberships` table queried on every kitchen-scoped request to derive allowed `kitchen_id` values.
    *   Admin routes protected by `Depends(require_role("admin"))`.
    *   Kitchen routes protected by `Depends(require_kitchen_access(kitchen_id))` which validates user membership.
*   **FR-2.3 Catalogue Management:**
    *   `GET /products`: List all active vegetables with base units.
    *   `GET /cut-options`: List all cut types (Dice, Slices, Julienne, Batons, Custom Size, Chopped, Grated, Peeled).
    *   `GET /kitchens/{id}/catalogue`: Returns kitchen-specific price overrides, stock availability, and compatible cuts.
*   **FR-2.4 Frontend Auth & Routing:**
    *   React Router v6 with `ProtectedRoute` component checking JWT and role claims.
    *   Zustand store managing token, user profile, and logout state.
    *   Axios interceptor attaching `Authorization: Bearer <token>` to all API requests.

---

## 3. Non-Functional Requirements (NFR)

*   **NFR-2.1 Security:**
    *   Passwords hashed using `bcrypt` (cost factor 12).
    *   JWTs signed with `HS256` algorithm using a 32-byte secret key loaded from environment variables.
    *   Refresh tokens stored as HTTP-only cookies or securely in `localStorage` with strict expiration (e.g., 7 days).
*   **NFR-2.2 Performance:**
    *   Catalogue API must respond in < 200ms for up to 1000 products.
    *   Database queries utilize indexes on `products.active`, `cut_options.id`, and `kitchen_memberships.user_id`.

---

## 4. Operational & Real-World Requirements (ORR)

*   **ORR-2.1 Seed Data Idempotency:**
    *   Seed script must be runnable multiple times without creating duplicate rows (use `INSERT ... ON CONFLICT DO NOTHING`).
*   **ORR-2.2 Demo Kitchen Setup:**
    *   Two demo kitchens: "Kitchen Central" (Downtown) and "Kitchen West" (Uptown).
    *   Staff accounts: `staff_central@chopwase.ai`, `staff_west@chopwase.ai`, `admin@chopwase.ai`, `customer@chopwase.ai`.
*   **ORR-2.3 Audit Trail Initialization:**
    *   Admin creation of kitchens and staff assignments must generate `audit_logs` entries with actor ID, action type, and timestamp.

---

## 5. UI Design System & Color Palette

### 5.1 Phase 2 UI Elements

*   **Login Page (`/login`):**
    *   Centered card on `#FFFBF5` background.
    *   Forest Olive `#354024` header text, Terracotta `#E06D3B` submit button.
    *   Error states (invalid password) use `#A8382B` text with `#FBE5E2` background.
*   **Protected Route Redirects:**
    *   Unauthenticated users attempting `/customer/*` are redirected to `/login`.
    *   Authenticated users with wrong role are redirected to their role-specific dashboard.
*   **Role-Specific Shells:**
    *   **Customer Shell:** Top navigation bar `#354024` fill, `#FFFBF5` logo, cart icon with `#E06D3B` badge.
    *   **Kitchen Shell:** Left sidebar `#F6EAD9` fill, `#E3D4BE` right border, active item `#E4E9DC` fill with `#354024` text.
    *   **Admin Shell:** Top bar `#354024`, scope indicator pill showing active kitchen context (`#354024` for Kitchen A, `#3D5A6C` for Kitchen B).
*   **Catalogue Cards:**
    *   Vegetable cards: `#F6EAD9` or `#FFFBF5` with `#E3D4BE` border.
    *   Photo container: `#EDE0CC` background so produce photography blends naturally.
    *   Cut option chips: Unselected `#FFFBF5` + `#E3D4BE` border; Selected `#354024` + `#FFFBF5` text.
    *   Custom size badge: `#F6EAD9` fill with `#C98A2E` border.
