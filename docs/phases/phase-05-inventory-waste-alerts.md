# Phase 5: Inventory Batches, Transactions, Waste & Alerts

**Academic Schedule:** Week 5  
**Deliverables:** Batch Management, Stock Movement Tracking, Waste Recording, Low-Stock & Near-Expiry Alerts  
**Primary Focus:** Kitchen-scoped inventory control with full transaction traceability and rule-based freshness alerts.

---

## 1. Product Requirements Document (PRD)

### 1.1 Problem & Vision
Kitchens must track raw inventory batches, record stock movements (receipt, consumption, waste, adjustment), and receive alerts for low stock or near-expiry items. All inventory operations must be kitchen-scoped and fully auditable.

### 1.2 Target Personas & Core Journeys
*   **Kitchen Staff:** Views inventory → adds batch (receipt) → records consumption against order → logs waste → sees low-stock/near-expiry alerts.
*   **Admin:** Views aggregate inventory across kitchens, waste summaries, and batch traceability.

### 1.3 Scope Boundaries
*   **In Scope for Phase 5:**
    *   `POST /kitchen/batches` (receipt), `POST /kitchen/transactions` (consumption/adjustment).
    *   `POST /kitchen/waste` (waste recording with reason).
    *   Alert engine: low-stock (quantity < threshold) and near-expiry (use_by < 3 days).
    *   Frontend inventory dashboard with batch table, transaction log, and alert panel.
*   **Out of Scope for Phase 5:**
    *   Automatic inventory deduction on order completion (manual for MVP, auto later).
    *   Supplier/purchase planning.
    *   Recipe assistant (Phase 6).

### 1.4 Success Criteria & Definition of Done
1.  Kitchen staff can add a batch (receipt) with product, quantity, unit, received date, and use-by date.
2.  Stock movement (consumption) reduces batch remaining quantity and creates transaction record.
3.  Waste recording reduces batch quantity and creates waste record with reason.
4.  Low-stock alert triggers when remaining quantity < configured threshold.
5.  Near-expiry alert triggers when use_by date is within 3 days.
6.  Inventory transactions reconcile: sum of transactions = batch received - remaining.

---

## 2. Functional Requirements (FR)

*   **FR-5.1 Batch Management:**
    *   `POST /kitchen/batches`: Create batch with `product_id`, `received_qty`, `unit`, `received_at`, `use_by`, `supplier` (optional).
    *   `GET /kitchen/inventory`: List all batches for the kitchen with remaining quantities.
    *   `GET /kitchen/inventory/{batch_id}`: Batch detail with transaction history.
*   **FR-5.2 Stock Transactions:**
    *   `POST /kitchen/transactions`: Record movement with `batch_id`, `type` (receipt/consumption/waste/adjustment), `quantity`, `order_id` (optional), `notes`.
    *   Transaction types:
        *   `receipt`: Increases remaining (linked to batch creation).
        *   `consumption`: Decreases remaining (linked to order processing).
        *   `waste`: Decreases remaining (linked to waste record).
        *   `adjustment`: Manual correction with reason.
    *   Each transaction updates `batch.remaining_qty` atomically.
*   **FR-5.3 Waste Recording:**
    *   `POST /kitchen/waste`: Records waste with `batch_id`, `quantity`, `reason` (trim, spoilage, expired, other), `recorded_by`.
    *   Creates corresponding `waste_record` and `inventory_transaction` (type=waste).
*   **FR-5.4 Alert Engine:**
    *   `GET /kitchen/alerts`: Returns active alerts for the kitchen.
    *   Alert types:
        *   `low_stock`: `remaining_qty < threshold` (configurable per product, default 500g or 5 pieces).
        *   `near_expiry`: `use_by - today <= 3 days`.
        *   `expired`: `use_by < today` (critical).
    *   Alerts sorted by severity (expired > near_expiry > low_stock).
*   **FR-5.5 Frontend Inventory Dashboard:**
    *   Batch table with columns: Product, Batch ID, Received, Remaining, Received Date, Use-By, Status.
    *   Transaction log (chronological, filterable by type).
    *   Alert panel with color-coded badges and action buttons.

---

## 3. Non-Functional Requirements (NFR)

*   **NFR-5.1 Transactional Integrity:**
    *   Batch creation and transaction recording wrapped in a single DB transaction.
    *   `remaining_qty` cannot go below 0 (database CHECK constraint).
    *   Transaction quantity must be positive; type determines direction.
*   **NFR-5.2 Performance:**
    *   Inventory dashboard loads in < 500ms for up to 100 batches.
    *   Alert computation runs in < 100ms.
*   **NFR-5.3 Auditability:**
    *   Every transaction has `actor_id`, `timestamp`, and `notes`.
    *   Transactions are immutable (no updates/deletes).

---

## 4. Operational & Real-World Requirements (ORR)

*   **ORR-5.1 Unit Consistency:**
    *   All quantities stored in base units (grams, pieces).
    *   Waste percentage calculated: `waste_qty / input_qty × 100`.
*   **ORR-5.2 Yield Tracking (Demo):**
    *   Demo: Show usable yield % = usable prepared weight ÷ raw input weight × 100.
    *   Trim loss % = trim waste weight ÷ raw input weight × 100.
*   **ORR-5.3 Near-Expiry Handling:**
    *   Near-expiry alerts (3 days) trigger visual indicator (3px left accent `#C98A2E`).
    *   Expired batches (use_by < today) highlighted with `#A8382B` accent.

---

## 5. UI Design System & Color Palette

### 5.1 Phase 5 UI Elements

*   **Inventory Dashboard (`/kitchen/inventory`):**
    *   Page background: `#F6EAD9`.
    *   Header: `#354024` with inventory scope pill.
*   **Batch Table:**
    *   Table header: `#354024` fill, `#FFFBF5` text.
    *   Rows: Alternating `#FFFBF5` and `#F6EAD9`.
    *   Near-expiry row: 3px left accent `#C98A2E`.
    *   Expired row: 3px left accent `#A8382B`.
    *   Remaining quantity: Bold `#2C1F17`; low stock highlighted `#C98A2E`.
*   **Stock Movement Types (Color-Coded):**
    *   Receipt: `#3B6E4C` (green badge).
    *   Consumption: `#354024` (olive badge).
    *   Waste: `#A8382B` (red badge).
    *   Adjustment: `#3D5A6C` (blue badge).
*   **Alert Panel:**
    *   Alert card: `#FFFBF5` with `#E3D4BE` border.
    *   Expired alert: `#FBE5E2` background, `#A8382B` text.
    *   Near-expiry alert: `#F7ECD7` background, `#8F5D14` text.
    *   Low-stock alert: `#F6EAD9` background, `#5C493C` text.
*   **Add Batch Modal:**
    *   Modal surface: `#FDF7EE`.
    *   Form fields: `#FFFBF5` background, `#E3D4BE` border, `#354024` focus ring.
    *   Save button: `#354024` fill, `#FFFBF5` text.
*   **Record Waste Modal:**
    *   Destructive action button: `#A8382B` fill, `#FFFBF5` text.
    *   Reason dropdown: Trim, Spoilage, Expired, Other.
