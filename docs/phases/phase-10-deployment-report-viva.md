# Phase 10: Deployment, Report, Slides & Viva Preparation

**Academic Schedule:** Week 10  
**Deliverables:** Docker Compose Deployment, Final Report, Viva Presentation, User Manual  
**Primary Focus:** Production-ready deployment, comprehensive documentation, and academic presentation preparation.

---

## 1. Product Requirements Document (PRD)

### 1.1 Problem & Vision
The final phase prepares the system for academic demonstration and submission. This includes Docker Compose deployment, comprehensive documentation, viva presentation, and user manual.

### 1.2 Target Personas & Core Journeys
*   **Academic Evaluators:** Review report, view demo, assess architecture.
*   **Project Team:** Present system, answer viva questions, submit deliverables.

### 1.3 Scope Boundaries
*   **In Scope for Phase 10:**
    *   Docker Compose deployment with all services (frontend, backend, postgres, redis optional).
    *   Environment configuration for production (`.env.production`).
    *   Database migration and seed scripts for demo.
    *   Final report (SRS, architecture, ERD, API docs, test results, limitations).
    *   Viva presentation slides.
    *   User manual with screenshots.
*   **Out of Scope for Phase 10:**
    *   Cloud deployment (AWS/GCP/Azure).
    *   CI/CD pipeline (optional bonus).

### 1.4 Success Criteria & Definition of Done
1.  `docker-compose up` starts all services successfully.
2.  Database migrations and seed data run automatically.
3.  Frontend accessible at `http://localhost:3000`.
4.  Backend API accessible at `http://localhost:8000` with docs at `/docs`.
5.  Demo script (Section 28 of main documentation) executes successfully.
6.  Final report submitted with all required sections.
7.  Viva presentation prepared and rehearsed.

---

## 2. Functional Requirements (FR)

*   **FR-10.1 Docker Compose:**
    *   Services: `postgres` (16-alpine), `backend` (FastAPI), `frontend` (React/Vite build).
    *   Volumes: PostgreSQL data, uploaded files (if any).
    *   Networks: Internal bridge network.
    *   Health checks: All services have health check endpoints.
*   **FR-10.2 Environment Configuration:**
    *   `.env.example` with all required variables documented.
    *   `.env.production` template for deployment.
    *   Secrets managed via environment variables (not committed).
*   **FR-10.3 Database Migration & Seed:**
    *   Alembic migrations run on container startup.
    *   Seed script populates demo data (2 kitchens, 5 products, 8 cuts, 20 recipes, 30 days orders).
    *   `make seed` or `python -m app.db.seed` command.
*   **FR-10.4 Documentation:**
    *   `README.md`: Setup guide, architecture overview, API reference.
    *   `docs/SRS.md`: Software Requirements Specification.
    *   `docs/architecture.md`: System architecture with diagrams.
    *   `docs/API.md`: API documentation (auto-generated from OpenAPI).
    *   `docs/test-plan.md`: Test cases and results.
*   **FR-10.5 Viva Preparation:**
    *   Presentation slides (15-20 slides).
    *   Demo script with step-by-step instructions.
    *   Q&A preparation document with anticipated questions.

---

## 3. Non-Functional Requirements (NFR)

*   **NFR-10.1 Deployment:**
    *   All services start within 60 seconds.
    *   Database persists data across container restarts.
    *   Frontend served via nginx or Vite preview.
*   **NFR-10.2 Documentation:**
    *   README must enable a new developer to run the project in < 15 minutes.
    *   All API endpoints documented with request/response examples.
*   **NFR-10.3 Presentation:**
    *   Demo runs in < 10 minutes.
    *   Slides follow academic presentation standards.

---

## 4. Operational & Real-World Requirements (ORR)

*   **ORR-10.1 Backup & Recovery:**
    *   Database backup script (`pg_dump`).
    *   Restore procedure documented.
*   **ORR-10.2 Monitoring (Basic):**
    *   Health check endpoints for all services.
    *   Docker logs accessible via `docker-compose logs`.
*   **ORR-10.3 Rollback:**
    *   Previous Docker image tags available for rollback.
    *   Database migration rollback tested.

---

## 5. UI Design System & Color Palette

### 5.1 Phase 10 UI Elements

*   **Production Build:**
    *   Frontend optimized bundle (minified, tree-shaken).
    *   Backend production server (uvicorn with workers).
*   **Documentation Site (Optional):**
    *   Markdown-to-HTML documentation.
    *   Code syntax highlighting.
*   **Final UI Polish:**
    *   All screens use consistent color tokens.
    *   Loading states and error handling complete.
    *   Responsive design verified on mobile and desktop.
*   **Demo Screenshots:**
    *   Customer: Catalogue, Cart, Recipe Assistant, Order Tracking.
    *   Kitchen: Order Queue, Inventory Dashboard, Forecast Charts.
    *   Admin: Dashboard, Kitchen Management, Audit Logs.

---

## 6. Academic Submission Package

Prepare the following deliverables:

1.  **Abstract & Problem Statement** (1 page)
2.  **Objectives & Scope** (1 page)
3.  **Competitor & Literature Review** (2-3 pages with dated evidence)
4.  **Software Requirements Specification (SRS)** (5-8 pages)
5.  **Role & Permission Matrix** (1 page table)
6.  **Architecture Diagram** (1 page)
7.  **Use-Case & Activity Diagrams** (2-3 pages)
8.  **Entity Relationship Diagram (ERD)** (1 page)
9.  **Database Schema & API Documentation** (3-5 pages)
10. **Recipe Dataset Description & Evaluation** (2-3 pages)
11. **Forecasting Methodology, Dataset, Baseline & Model Metrics** (3-4 pages)
12. **Test Cases & Test Results** (3-5 pages)
13. **Screenshots of Customer, Kitchen & Admin Interfaces** (4-6 pages)
14. **Deployment Guide, Source Repository & User Manual** (3-5 pages)
15. **Final Report & Viva Presentation** (10-15 slides)

### 6.1 Strongest Academic Contribution
The strongest academic contribution should be demonstrable multi-kitchen data isolation, two-way recipe intelligence, and measured forecasting — not simply the number of screens or AI APIs used.

### 6.2 Final Recommendation
Prioritize the academic project. Build a secure multi-kitchen platform with separate role interfaces, two-way recipe intelligence, kitchen-scoped inventory, and a properly evaluated forecasting component. Keep startup assumptions separate from academic results.
