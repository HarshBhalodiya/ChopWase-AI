# Phase 8: Admin Dashboard, Analytics & Integration

**Academic Schedule:** Week 8  
**Deliverables:** Admin Dashboard, Aggregate Analytics, Audit Log Viewer, End-to-End Integration Testing  
**Primary Focus:** Building the admin governance interface with cross-kitchen analytics and completing end-to-end system integration.

---

## 1. Product Requirements Document (PRD)

### 1.1 Problem & Vision
Administrators need a comprehensive dashboard to manage kitchens, users, catalogue items, and view aggregate analytics across all kitchens. The system must provide audit log viewing and ensure all components work together end-to-end.

### 1.2 Target Personas & Core Journeys
*   **Admin:** Logs in → views aggregate dashboard → manages kitchens/users/catalogue → views audit logs → exports reports.
*   **All Roles (indirect):** System integration ensures smooth data flow between customer orders, kitchen processing, and admin analytics.

### 1.3 Scope Boundaries
*   **In Scope for Phase 8:**
    *   Admin dashboard with aggregate KPIs (orders, revenue, waste, forecasts).
    *   CRUD for kitchens, users, products, cut options, product-cut compatibility.
    *   Kitchen catalogue management (prices, availability per kitchen).
    *   Audit log viewer with filtering.
    *   End-to-end integration testing (customer → order → kitchen → inventory → admin).
*   **Out of Scope for Phase 8:**
    *   Advanced analytics (ML-based insights).
    *   Real-time WebSocket dashboards.
    *   Export to external systems.

### 1.4 Success Criteria & Definition of Done
1.  Admin can create, update, and deactivate kitchens.
2.  Admin can create users and assign roles/kitchen memberships.
3.  Admin can manage products, cut options, and product-cut compatibility.
4.  Admin can view aggregate metrics across all kitchens.
5.  Audit log viewer shows all admin actions with actor, action, resource, and timestamp.
6.  End-to-end test passes: Customer places order → Kitchen processes → Inventory deducted → Admin sees analytics.

---

## 2. Functional Requirements (FR)

*   **FR-8.1 Admin Dashboard:**
    *   `GET /admin/analytics`: Aggregate KPIs (total orders, revenue, waste %, forecast accuracy) across all kitchens.
    *   `GET /admin/analytics/kitchens`: Per-kitchen breakdown.
    *   Dashboard widgets: Order volume chart, Revenue trend, Waste summary, Forecast accuracy.
*   **FR-8.2 Kitchen Management:**
    *   `POST /admin/kitchens`: Create kitchen with name, address, service area.
    *   `GET /admin/kitchens`: List all kitchens with status.
    *   `PATCH /admin/kitchens/{id}`: Update kitchen details.
    *   `DELETE /admin/kitchens/{id}`: Soft delete (set status=inactive).
*   **FR-8.3 User Management:**
    *   `POST /admin/users`: Create user with role and kitchen memberships.
    *   `GET /admin/users`: List users with filters (role, kitchen, status).
    *   `PATCH /admin/users/{id}`: Update role, memberships, or status.
*   **FR-8.4 Catalogue Management:**
    *   `POST /admin/products`: Create product with name, category, base unit, base price.
    *   `GET /admin/products`: List products.
    *   `PATCH /admin/products/{id}`: Update product.
    *   `POST /admin/cut-options`: Create cut option.
    *   `POST /admin/product-cut-compat`: Set compatibility matrix.
    *   `PATCH /admin/kitchens/{id}/catalogue`: Set kitchen-specific prices and availability.
*   **FR-8.5 Audit Log Viewer:**
    *   `GET /admin/audit-logs?action=&actor=&resource=&from=&to=`: Filtered audit log query.
    *   Audit log entries: `actor_id`, `action`, `resource_type`, `resource_id`, `timestamp`, `details`.
*   **FR-8.6 Frontend Admin Dashboard:**
    *   KPI cards: Total Orders, Revenue, Waste %, Forecast Accuracy.
    *   Charts: Order volume (bar), Revenue trend (line), Waste by kitchen (pie).
    *   Management tables: Kitchens, Users, Products, Cut Options.
    *   Audit log table with filters and pagination.

---

## 3. Non-Functional Requirements (NFR)

*   **NFR-8.1 Performance:**
    *   Admin dashboard loads in < 1s.
    *   Analytics queries use database indexes and materialized views where appropriate.
*   **NFR-8.2 Security:**
    *   All admin routes protected by `require_role("admin")`.
    *   Audit logs are append-only (no updates/deletes).
*   **NFR-8.3 Data Integrity:**
    *   Kitchen deletion is soft delete (preserves historical data).
    *   User deactivation prevents login but preserves order history.

---

## 4. Operational & Real-World Requirements (ORR)

*   **ORR-8.1 End-to-End Testing:**
    *   E2E test script: Customer login → browse → add to cart → place order → kitchen login → accept → prepare → pack → ready → customer sees status → admin sees analytics.
*   **ORR-8.2 Multi-Kitchen Isolation Verification:**
    *   Automated test: Kitchen A staff cannot access Kitchen B orders (HTTP 403).
    *   Automated test: Customer cannot access kitchen/admin APIs (HTTP 403).
*   **ORR-8.3 Demo Data Consistency:**
    *   Seed data includes 2 kitchens, 5 products, 8 cut types, 20 recipes, 30 days of synthetic orders.

---

## 5. UI Design System & Color Palette

### 5.1 Phase 8 UI Elements

*   **Admin Dashboard (`/admin/dashboard`):**
    *   Page background: `#FFFBF5` (governance tone).
    *   Header: `#354024` with kitchen scope pills.
*   **KPI Cards:**
    *   Card surface: `#F6EAD9` with `#E3D4BE` border.
    *   KPI value: `#2C1F17` bold, large.
    *   KPI label: `#5C493C` secondary.
    *   Trend indicator: `#3B6E4C` (up) / `#A8382B` (down).
*   **Charts:**
    *   Bar chart (order volume): `#354024` bars.
    *   Line chart (revenue): `#E06D3B` line.
    *   Pie chart (waste by kitchen): `#354024` and `#3D5A6C` segments.
    *   Grid lines: `#E3D4BE`.
*   **Management Tables:**
    *   Table header: `#354024` fill, `#FFFBF5` text.
    *   Rows: Alternating `#FFFBF5` and `#F6EAD9`.
    *   Action buttons: Edit `#354024`, Delete `#A8382B`.
*   **Audit Log Table:**
    *   Monospace IDs: `#5C493C`.
    *   Action badges: Create `#3B6E4C`, Update `#3D5A6C`, Delete `#A8382B`.
    *   Zebra rows: `#FFFBF5` and `#F6EAD9`.
*   **Kitchen Scope Pills:**
    *   Kitchen A: `#354024` fill, `#FFFBF5` text.
    *   Kitchen B: `#3D5A6C` fill, `#FFFBF5` text.
*   **Create/Edit Modals:**
    *   Modal surface: `#FDF7EE`.
    *   Form fields: `#FFFBF5` background, `#E3D4BE` border.
    *   Save button: `#354024` fill.
    *   Cancel button: Transparent with `#E3D4BE` border.
