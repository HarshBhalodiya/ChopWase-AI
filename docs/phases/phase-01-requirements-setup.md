# Phase 1: Requirements, Architecture, ERD & Repository Setup

**Academic Schedule:** Week 1  
**Deliverables:** Software Requirements Specification (SRS), System Architecture, Entity-Relationship Diagram (ERD), Repository Scaffold & Docker Environment  
**Primary Focus:** Foundations of multi-tenant kitchen architecture, relational data modeling, and development environment setup.

---

## 1. Product Requirements Document (PRD)

### 1.1 Problem & Vision
ChopWase AI requires an architecturally sound foundation capable of supporting three distinct operational roles (Customer, Kitchen Staff, Admin) and multiple physical kitchens without architectural refactoring later. The MVP must establish deterministic kitchen tenancy, strict data isolation, and a modular monolithic structure.

### 1.2 Target Personas & Core Journeys
*   **Customer:** Needs an intuitive web portal to select clean vegetable cuts or explore recipes without technical friction.
*   **Kitchen Staff:** Requires high-contrast, uncluttered order queues tied exclusively to their authorized kitchen station.
*   **System Admin:** Requires comprehensive oversight of kitchen branches, user credentials, catalogue configurations, and system health.

### 1.3 Scope Boundaries
*   **In Scope for Phase 1:**
    *   System SRS and role-based access control (RBAC) permission matrix.
    *   Relational database schema (PostgreSQL) covering users, kitchens, memberships, products, cut options, recipes, orders, inventory, waste, and audit trails.
    *   Repository structure with Docker Compose configuring PostgreSQL and development containers.
    *   Unified design token system based on the selected Warm Cream / Forest Olive / Terracotta palette.
*   **Out of Scope for Phase 1:**
    *   Live business workflows, order placement, or external payment integrations.
    *   Live machine learning model training (forecasting/LLM).

### 1.4 Success Criteria & Definition of Done
1.  Complete SRS document reviewed against academic criteria.
2.  PostgreSQL container launches via `docker-compose up` with automated schema migrations.
3.  Initial database seeding script runs cleanly, creating 2 demo kitchens (e.g., "Kitchen Central" and "Kitchen West") and foundational role permissions.
4.  FastAPI backend connects to PostgreSQL with health check endpoint returning HTTP 200 and database connectivity status.
5.  Frontend Vite/React app initialized with Tailwind CSS configured with custom color tokens.

---

## 2. Functional Requirements (FR)

*   **FR-1.1 Repository Structure:** The repository must follow the modular monolith pattern:
    *   `backend/`: FastAPI application (`app/api`, `app/core`, `app/models`, `app/schemas`, `app/services`, `app/ml`).
    *   `frontend/`: React single-page application with role-based routing (`/customer/*`, `/kitchen/*`, `/admin/*`).
    *   `docs/`: Specifications, architecture documentation, ERD diagrams, and testing guides.
*   **FR-1.2 Database Schema Initialization:**
    *   Tables created with appropriate foreign keys, cascading rules, and check constraints:
        *   `users`, `roles`, `kitchens`, `kitchen_memberships`
        *   `products`, `cut_options`, `product_cut_compatibility`
        *   `recipes`, `recipe_ingredients`
        *   `orders`, `order_items`, `order_status_history`
        *   `inventory_batches`, `inventory_transactions`, `waste_records`
        *   `forecast_runs`, `audit_logs`
*   **FR-1.3 Environment & Config Management:**
    *   Pydantic Settings (`pydantic-settings`) loading from `.env` with validation for database URL, JWT secret key, and environment flags.
    *   `docker-compose.yml` defining `postgres:16-alpine` with healthcheck intervals and persistent named volume.
*   **FR-1.4 Health Check API:**
    *   `GET /api/v1/health`: Returns service status, version (`0.1.0`), database ping latency, and system timestamp.

---

## 3. Non-Functional Requirements (NFR)

*   **NFR-1.1 Security & Multi-Tenancy Design:**
    *   Every kitchen-scoped entity must have a non-nullable `kitchen_id` foreign key.
    *   Database connection must utilize parameterized queries (SQLAlchemy 2.0 ORM / asyncpg) preventing SQL injection.
    *   Secrets must never be committed to Git; `.env.example` provided with safe placeholder defaults.
*   **NFR-1.2 Portability & Reproducibility:**
    *   Environment must spin up reproducibly on Windows, macOS, and Linux using Docker and standard Python 3.11+ / Node.js 20+ environments.
*   **NFR-1.3 Code Quality & Maintainability:**
    *   Strict typing enforced in Python via `mypy` and Pydantic v2.
    *   Frontend ESLint and Prettier configurations enforcing clean code standards.

---

## 4. Operational & Real-World Requirements (ORR)

*   **ORR-1.1 Local Development Resilience:**
    *   Local setup script must detect if PostgreSQL port 5432 is already bound and provide clear diagnostic instructions.
    *   Database initialization must be idempotent (`CREATE TABLE IF NOT EXISTS` or Alembic migrations).
*   **ORR-1.2 Data Integrity Guardrails:**
    *   All financial and weight calculations must use PostgreSQL `NUMERIC(10, 2)` or `NUMERIC(10, 3)` rather than floating-point numbers to prevent floating-point rounding errors on produce weights.
*   **ORR-1.3 Academic Demonstration Readiness:**
    *   Include a standalone seed script (`python -m app.db.seed`) that can reset and repopulate demo data in under 5 seconds during academic defense sessions.

---

## 5. UI Design System & Color Palette

### 5.1 Design Tokens
```css
:root {
  /* Canvas & Surfaces */
  --bg-canvas: #FFFBF5;          /* Warm Cream page background */
  --surface-card: #F6EAD9;       /* Oatmeal Beige containers & sheets */
  --surface-elevated: #FDF7EE;   /* Lifted modals & dropdowns */
  --surface-sunken: #EDE0CC;     /* Recessed wells & inactive tracks */

  /* Brand Primary */
  --brand-primary: #354024;        /* Forest Olive */
  --brand-primary-hover: #27301A;
  --brand-primary-soft: #E4E9DC;

  /* Brand Accent */
  --brand-accent: #E06D3B;         /* Terracotta */
  --brand-accent-hover: #C55829;
  --brand-accent-soft: #FBE7DE;

  /* Typography */
  --text-primary: #2C1F17;       /* Espresso Brown */
  --text-secondary: #5C493C;     /* Muted labels & units */
  --text-muted: #877466;         /* Placeholders & disabled labels */
  --text-on-primary: #FFFBF5;
  --text-on-accent: #FFFBF5;

  /* Borders */
  --border-subtle: #E3D4BE;      /* Hairline dividers & cards */
  --border-strong: #B8A48B;      /* Active inputs & focus rings */

  /* States */
  --state-ok: #3B6E4C;           /* Fresh stock / active status */
  --state-warn: #C98A2E;         /* Warning alerts */
  --state-danger: #A8382B;       /* Errors / stockout / forbidden */
  --state-info: #3D5A6C;         /* System notes / batch info */
}
```

### 5.2 Phase 1 UI Elements (Design System Style Guide & Shell)
*   **App Shell Preview:** Top bar filled with `#354024` with `#FFFBF5` typography.
*   **Design System Documentation Page:** An internal UI component gallery demonstrating token swatches, typography scale (`2C1F17` on `#FFFBF5`), button states (Primary, Secondary, Accent, Danger), and card elevations.
*   **Role Theme Testing:**
    *   `/customer/*`: Generous warm cream `#FFFBF5` canvas with terracotta `#E06D3B` badges.
    *   `/kitchen/*`: Oatmeal `#F6EAD9` panels with high-contrast Forest Olive `#354024` banners.
    *   `/admin/*`: Governance layout featuring dual-kitchen scope indicator pills (`#354024` for Kitchen A, `#3D5A6C` for Kitchen B).
