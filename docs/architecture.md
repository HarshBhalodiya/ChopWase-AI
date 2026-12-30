# System Architecture — ChopWase AI

## 1. Overview

ChopWase AI is a modular monolith: one FastAPI backend, one React SPA, one PostgreSQL database. All three user roles (Customer, Kitchen, Admin) are served by the same codebase with role-based routing.

## 2. High-Level Architecture

```
┌──────────────────────────────────────────────────┐
│              React SPA (Vite + Tailwind)         │
│  /customer/*  /kitchen/*  /admin/*  /login       │
└────────────────────┬─────────────────────────────┘
                     │ HTTP (Axios, JWT in header)
                     ▼
┌──────────────────────────────────────────────────┐
│           FastAPI (Python 3.11+, Uvicorn)        │
│  /api/v1/health  /api/v1/auth  /api/v1/catalogue │
│  /api/v1/admin  (more modules in later phases)   │
└────────────────────┬─────────────────────────────┘
                     │ SQLAlchemy 2.0 async + asyncpg
                     ▼
┌──────────────────────────────────────────────────┐
│              PostgreSQL 16 (Docker)              │
│  users, roles, kitchens, kitchen_memberships,    │
│ products, cut_options, product_cut_compatibility,│
│ recipes, recipe_ingredients, orders, order_items,│
│  order_status_history, inventory_batches,        │
│  inventory_transactions, waste_records,          │
│  forecast_runs, audit_logs                       │
└──────────────────────────────────────────────────┘
```

## 3. Module Structure

### Backend (`backend/app/`)

| Directory | Purpose |
|-----------|---------|
| `api/` | FastAPI routers (health, auth, catalogue, admin, …) |
| `core/` | Config (Pydantic Settings), DB engine/session, security (JWT, password hashing) |
| `models/` | SQLAlchemy ORM models (`sql.py`) |
| `schemas/` | Pydantic request/response schemas |
| `services/` | Business logic (added per phase) |
| `ml/` | Forecasting utilities (added in Phase 7) |
| `db/` | Seed script (`seed.py`) |

### Frontend (`frontend/src/`)

| Directory | Purpose |
|-----------|---------|
| `app/` | App entry (`main.jsx`, `App.jsx`) |
| `routes/` | Route definitions |
| `layouts/` | Role-based layouts (Customer, Kitchen, Admin) |
| `features/` | Feature components (CatalogueView, AdminDashboard, Login, …) |
| `components/` | Shared UI components |
| `services/` | API client (Axios) |
| `store/` | Zustand auth store |

## 4. Multi-Tenancy & Security

- **Kitchen scoping:** Every kitchen-scoped entity has a non-nullable `kitchen_id` FK. Backend derives allowed kitchen IDs from `kitchen_memberships` (never trusts browser-supplied `kitchen_id`).
- **Authentication:** JWT tokens (python-jose) with role claim. Passwords hashed with bcrypt (passlib).
- **Authorization:** FastAPI dependency injection (`deps.py`) enforces role and kitchen membership on every protected route.
- **Data isolation:** Kitchen A staff cannot access Kitchen B orders, inventory, or waste records. Customers can only access their own orders.
- **SQL injection prevention:** SQLAlchemy 2.0 ORM with parameterized queries (asyncpg driver).

## 5. Data Flow

1. Customer selects vegetable + cut + quantity → frontend sends to `POST /api/v1/orders`.
2. Backend validates product-cut compatibility, calculates price server-side, assigns kitchen.
3. Order persisted with `kitchen_id`; status history recorded with actor + timestamp.
4. Kitchen staff sees only their kitchen's orders via `GET /api/v1/kitchen/orders`.
5. Status transitions are validated; inventory deductions are idempotent.
6. Admin views aggregate metrics via `GET /api/v1/admin/analytics`.

## 6. Database Design

- **ORM:** SQLAlchemy 2.0 async (`DeclarativeBase`).
- **Migrations:** Alembic (planned).
- **Numeric precision:** `NUMERIC(10,2)` / `NUMERIC(10,3)` for weights and prices (no floating-point).
- **Audit trail:** `audit_logs` table records actor, action, resource, timestamp.

## 7. Deployment

- **Local dev:** Docker Compose (PostgreSQL 16 + FastAPI + Nginx-served React).
- **Port mapping:** Postgres 5433 (host) → 5432 (container), Backend 8000, Frontend 5173 (dev) / 80 (prod).
- **Environment:** `.env` file (git-ignored); `.env.example` committed as template.

## 8. Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite 6, Tailwind CSS 4, Axios, Zustand |
| Backend | Python 3.11+, FastAPI 0.115, SQLAlchemy 2.0, asyncpg, Pydantic v2 |
| Database | PostgreSQL 16 (Docker) |
| Auth | JWT (python-jose), bcrypt (passlib) |
| ML (later) | pandas, scikit-learn, XGBoost |
| Deployment | Docker Compose |

## 9. Design Tokens

Unified palette (Warm Cream / Forest Olive / Terracotta) defined in `frontend/src/index.css` as CSS variables and mirrored in Phase 1 documentation. All UI components use these tokens.
