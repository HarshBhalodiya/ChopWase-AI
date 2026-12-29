# Software Requirements Specification — ChopWase AI

## 1. Purpose
ChopWase AI is a role-based, multi-kitchen platform for ordering cleaned, peeled, pre-cut vegetables in customer-selected cuts and quantities, with two-way recipe intelligence and demand forecasting.

## 2. Scope
Three interfaces (Customer, Kitchen, Admin) in one React app over a shared FastAPI/PostgreSQL backend. Multiple kitchens supported from the start with kitchen-scoped orders, staff memberships, inventory, and reporting.

## 3. User Classes
- Customer: browse catalogue, recipe tools, cart, own orders.
- Kitchen staff: process assigned kitchen's orders, manage stock/waste.
- Admin: manage kitchens, users, catalogue, prices, reports, audit logs.

## 4. Functional Requirements
- FR-AUTH: JWT auth, RBAC, password hashing.
- FR-MULTI: kitchen_memberships link staff to kitchens; backend derives allowed kitchen IDs.
- FR-CAT: products, cut_options, product_cut_compatibility.
- FR-ORDER: cart validation, order creation, kitchen assignment, price snapshots, status history.
- FR-INV: batches, transactions, waste, alerts.
- FR-RECIPE: dish-to-ingredients and ingredients-to-recipes, catalogue-grounded.
- FR-FORECAST: per-kitchen per-SKU daily demand, baseline + candidate model, MAE/WAPE.
- FR-ADMIN: CRUD kitchens/users/catalogue, analytics, audit logs.

## 5. Non-Functional
- Security: backend enforces all authorization; SQL injection prevention via ORM; secrets in env.
- Multi-tenancy: non-nullable kitchen_id on kitchen-scoped entities.
- Portability: Docker Compose; Python 3.11+, Node 20+.
- Data integrity: NUMERIC for weights/prices; idempotent operations; DB transactions.

## 6. Constraints
- Academic MVP in 10 weeks; modular monolith; no microservices initially.

## 7. Acceptance Criteria
- Customer cannot access kitchen/admin APIs.
- Kitchen A cannot access Kitchen B data.
- Admin can create kitchens and assign staff.
- Both recipe directions return editable catalogue-grounded results.
- Forecast compared with baseline.
- Inventory transactions traceable; duplicate deductions prevented.