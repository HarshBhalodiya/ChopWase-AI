# Phase 3: Cut Selection, Cart, Order Placement & Kitchen Assignment

**Academic Schedule:** Week 3  
**Deliverables:** Customer Order Flow, Server-Side Price Calculation, Order Creation, Kitchen Assignment Logic  
**Primary Focus:** Enabling customers to select valid vegetable-cut combinations, manage carts, and place orders with deterministic kitchen assignment.

---

## 1. Product Requirements Document (PRD)

### 1.1 Problem & Vision
Customers need a seamless flow to choose vegetables, select supported cut types, specify quantities, and place orders. The backend must validate product-cut-kitchen compatibility, calculate prices server-side, and assign orders to an eligible kitchen deterministically.

### 1.2 Target Personas & Core Journeys
*   **Customer:** Browses catalogue → selects vegetable → chooses cut type & quantity → reviews cart → places order → sees confirmation with kitchen assignment.
*   **Kitchen Staff (indirect):** Orders appear in their kitchen queue once assigned.
*   **Admin (indirect):** Order data feeds into analytics later.

### 1.3 Scope Boundaries
*   **In Scope for Phase 3:**
    *   Cart state management (Zustand) with server-side validation.
    *   `POST /orders` endpoint with full validation (product-cut compatibility, kitchen availability, quantity limits).
    *   Kitchen assignment algorithm (deterministic: nearest kitchen with stock, or round-robin for demo).
    *   Order status history tracking (Pending → Queued → Assigned).
    *   Frontend cart UI, checkout page, and order confirmation screen.
*   **Out of Scope for Phase 3:**
    *   Kitchen staff order processing (Phase 4).
    *   Inventory deduction (Phase 5).
    *   Recipe assistant (Phase 6).

### 1.4 Success Criteria & Definition of Done
1.  Customer can add a vegetable with a valid cut type and quantity to cart.
2.  Attempting to add an incompatible product-cut combination returns HTTP 422 with a clear error message.
3.  Price is calculated server-side; frontend cannot override price.
4.  Order is created exactly once (idempotent: duplicate submit returns existing order).
5.  Order is assigned to an eligible kitchen deterministically.
6.  Customer sees order confirmation with order ID, kitchen name, and estimated status.

---

## 2. Functional Requirements (FR)

*   **FR-3.1 Cart Management:**
    *   `POST /cart/validate`: Accepts cart items (product_id, cut_option_id, quantity, unit), validates compatibility, returns priced line items.
    *   `POST /orders`: Creates order with server-calculated totals, assigns kitchen, returns order summary.
    *   Cart stored in frontend state (Zustand) with localStorage persistence.
*   **FR-3.2 Product-Cut Compatibility Validation:**
    *   `product_cut_compatibility` table checked: product must be compatible with cut for the assigned kitchen.
    *   Custom size cuts require kitchen confirmation flag.
*   **FR-3.3 Kitchen Assignment:**
    *   Algorithm: Find kitchens where all ordered items are available (stock ≥ requested quantity) and product-cut compatible.
    *   If multiple eligible, assign to kitchen with lowest current order load (round-robin fallback for demo).
    *   If no eligible kitchen, return HTTP 409 Conflict with message.
*   **FR-3.4 Order Status Lifecycle:**
    *   Initial status: `Pending` → `Queued` (after kitchen assignment).
    *   `order_status_history` records each transition with actor_id, timestamp, and notes.
*   **FR-3.5 Price Calculation:**
    *   Price per unit fetched from `kitchen_catalogue` (kitchen-specific price override) or `products.base_price`.
    *   Total = sum of (quantity × unit_price) for all line items.
    *   Price snapshot stored in `order_items.price_snapshot`.

---

## 3. Non-Functional Requirements (NFR)

*   **NFR-3.1 Idempotency:**
    *   `POST /orders` accepts an `idempotency_key` (UUID) from frontend.
    *   Duplicate key returns existing order (HTTP 200) instead of creating duplicate (HTTP 201).
*   **NFR-3.2 Data Integrity:**
    *   Order creation and kitchen assignment wrapped in a single database transaction.
    *   Foreign key constraints prevent orphaned order items.
*   **NFR-3.3 Performance:**
    *   Cart validation must complete in < 300ms.
    *   Order placement must complete in < 500ms.

---

## 4. Operational & Real-World Requirements (ORR)

*   **ORR-3.1 Quantity Validation:**
    *   Minimum order quantity enforced per product (e.g., 100g for grated items).
    *   Maximum order quantity per order to prevent abuse (e.g., 5kg per SKU).
*   **ORR-3.2 Unit Consistency:**
    *   All quantities stored in base units (grams for weight, pieces for count).
    *   Frontend displays user-friendly units (kg, pieces) with conversion.
*   **ORR-3.3 Kitchen Capacity (Demo):**
    *   For academic demo, kitchen assignment is deterministic and explainable.
    *   Demo script: "Order assigned to Kitchen Central because it has stock and lowest queue."

---

## 5. UI Design System & Color Palette

### 5.1 Phase 3 UI Elements

*   **Vegetable Detail / Cut Selection Modal:**
    *   Modal surface: `#FDF7EE` with `rgba(44, 31, 23, 0.45)` backdrop.
    *   Cut option chips: Unselected `#FFFBF5` + `#E3D4BE` border; Selected `#354024` + `#FFFBF5` text.
    *   Custom size badge: `#F6EAD9` fill with `#C98A2E` border.
    *   Quantity stepper: `#FFFBF5` field, `#E3D4BE` border, `#354024` focus ring.
    *   Incompatible cuts: `#EDE0CC` + `#877466` with tooltip explaining compatibility.
*   **Cart Page (`/customer/cart`):**
    *   Cart summary panel: `#F6EAD9` surface.
    *   Dashed divider `#E3D4BE` before server-calculated total.
    *   Price snapshot note in `#5C493C`.
    *   "Place Order" CTA: `#354024` fill, `#FFFBF5` text, `#27301A` hover.
*   **Order Confirmation Screen:**
    *   Success state: `#3B6E4C` checkmark icon.
    *   Order ID in monospace `#5C493C`.
    *   Kitchen name badge: `#E4E9DC` fill, `#354024` text.
    *   Status badge "Queued": `#F6EAD9` / `#5C493C`.
*   **Cart Item Rows:**
    *   Zebra striping: `#FFFBF5` and `#F6EAD9` at low density.
    *   Remove button: `#A8382B` text on hover.
