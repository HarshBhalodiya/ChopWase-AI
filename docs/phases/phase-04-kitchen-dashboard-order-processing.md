# Phase 4: Kitchen Dashboard & Order Status Workflow

**Academic Schedule:** Week 4  
**Deliverables:** Kitchen-Scoped Order Queue, Status Transition API, Kitchen Order Detail View, Preparation Tracking  
**Primary Focus:** Enabling kitchen staff to view, accept, and process orders assigned to their kitchen with strict status transition rules.

---

## 1. Product Requirements Document (PRD)

### 1.1 Problem & Vision
Kitchen staff need a dedicated, high-density interface to view incoming orders, accept them, update preparation/packing status, and track progress. The backend must enforce valid status transitions and ensure staff can only access their assigned kitchen's orders.

### 1.2 Target Personas & Core Journeys
*   **Kitchen Staff:** Logs in → sees order queue for their kitchen → accepts order → updates status (Preparing → Packed → Ready) → marks complete.
*   **Customer (indirect):** Sees real-time status updates on their order tracking page.

### 1.3 Scope Boundaries
*   **In Scope for Phase 4:**
    *   `GET /kitchen/orders` (kitchen-scoped, paginated, filterable by status).
    *   `PATCH /kitchen/orders/{id}/status` with transition validation.
    *   Kitchen order detail view with item breakdown and customer notes.
    *   Frontend kitchen dashboard with order cards, status filters, and action buttons.
*   **Out of Scope for Phase 4:**
    *   Inventory deduction (Phase 5).
    *   Waste recording (Phase 5).
    *   Recipe assistant (Phase 6).

### 1.4 Success Criteria & Definition of Done
1.  Kitchen staff sees only orders assigned to their kitchen.
2.  Attempting to access another kitchen's order returns HTTP 403.
3.  Status transitions follow allowed paths (e.g., cannot go from `Pending` to `Packed` without `Preparing`).
4.  Order detail view shows all items with cut types, quantities, and prices.
5.  Customer order tracking page reflects status changes in real-time (polling or WebSocket).

---

## 2. Functional Requirements (FR)

*   **FR-4.1 Kitchen Order Queue:**
    *   `GET /kitchen/orders?status=&page=&limit=`: Returns paginated orders for the authenticated user's kitchen.
    *   Supports filtering by status: `Queued`, `Accepted`, `Preparing`, `Packed`, `Ready`, `Completed`, `Cancelled`.
    *   Sorted by creation time (oldest first for queue, newest first for completed).
*   **FR-4.2 Status Transition API:**
    *   `PATCH /kitchen/orders/{id}/status`: Accepts `{ "status": "Accepted", "notes": "..." }`.
    *   Allowed transitions:
        *   `Queued` → `Accepted` (staff accepts)
        *   `Accepted` → `Preparing` (start prep)
        *   `Preparing` → `Packed` (packing complete)
        *   `Packed` → `Ready` (ready for pickup/delivery)
        *   `Ready` → `Completed` (delivered/picked up)
        *   Any → `Cancelled` (with reason, admin or staff)
    *   Invalid transition returns HTTP 422 with allowed transitions list.
*   **FR-4.3 Order Detail View:**
    *   `GET /kitchen/orders/{id}`: Returns full order with items, customer info (name, phone), timestamps, and status history.
    *   Kitchen staff cannot see customer payment details (none in MVP).
*   **FR-4.4 Status History:**
    *   Every transition creates an `order_status_history` record with `actor_id`, `from_status`, `to_status`, `timestamp`, and `notes`.
*   **FR-4.5 Frontend Kitchen Dashboard:**
    *   Order cards grouped by status (Kanban-style or tabbed).
    *   Action buttons: "Accept", "Start Prep", "Mark Packed", "Mark Ready", "Complete".
    *   Real-time polling (5s interval) for new orders.

---

## 3. Non-Functional Requirements (NFR)

*   **NFR-4.1 Concurrency:**
    *   Status transitions use optimistic locking (version column) to prevent race conditions.
    *   If two staff members attempt to accept the same order, one gets HTTP 409 Conflict.
*   **NFR-4.2 Performance:**
    *   Order queue loads in < 300ms for up to 50 orders.
    *   Status update reflects on customer tracking page within 5 seconds (polling interval).
*   **NFR-4.3 Auditability:**
    *   Every status transition logged in `order_status_history` with immutable records.

---

## 4. Operational & Real-World Requirements (ORR)

*   **ORR-4.1 Kitchen Capacity (Demo):**
    *   For academic demo, show 2-3 concurrent orders in different statuses.
    *   Demo script: "Kitchen A accepts order → prepares → packs → marks ready."
*   **ORR-4.2 Error Recovery:**
    *   If status update fails (network error), frontend shows retry button.
    *   Backend returns idempotent response for duplicate status update (same status).
*   **ORR-4.3 Customer Notification (Future):**
    *   MVP: Customer polls order tracking page.
    *   Future: WebSocket or push notification for status changes.

---

## 5. UI Design System & Color Palette

### 5.1 Phase 4 UI Elements

*   **Kitchen Dashboard (`/kitchen/orders`):**
    *   Page background: `#F6EAD9` (operational density).
    *   Header bar: `#354024` fill with kitchen name and scope pill.
    *   Status filter tabs: Inactive `#5C493C`; Active `#2C1F17` with `#354024` underline.
*   **Order Cards:**
    *   Card surface: `#FFFBF5` with `#E3D4BE` border.
    *   Order ID: Monospace `#5C493C`.
    *   Customer name: `#2C1F17` bold.
    *   Item list: `#5C493C` secondary text.
    *   Total: `#2C1F17` bold.
*   **Status Badges:**
    *   Queued: `#F6EAD9` / `#5C493C`
    *   Accepted: `#E4E9DC` / `#354024`
    *   Preparing: `#F7ECD7` / `#8F5D14`
    *   Packed: `#3B6E4C` / `#FFFBF5`
    *   Ready: `#E06D3B` / `#FFFBF5`
    *   Completed: `#3B6E4C` / `#FFFBF5`
    *   Cancelled: `#FBE5E2` / `#A8382B`
*   **Action Buttons:**
    *   Accept: `#354024` fill, `#FFFBF5` text.
    *   Start Prep: `#E06D3B` fill, `#FFFBF5` text.
    *   Mark Packed: `#3B6E4C` fill, `#FFFBF5` text.
    *   Mark Ready: `#E06D3B` fill, `#FFFBF5` text.
    *   Complete: `#354024` fill, `#FFFBF5` text.
    *   Cancel: `#A8382B` fill, `#FFFBF5` text.
*   **Customer Order Tracking (`/customer/orders/{id}`):**
    *   Progress stepper: Completed steps `#3B6E4C`, current step `#E06D3B`, future steps `#E3D4BE`.
    *   Status timeline: Vertical line `#E3D4BE`, dots `#354024`.
