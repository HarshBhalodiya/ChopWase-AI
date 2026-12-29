# ChopWase AI — 10-Week Academic Project Phases

This directory contains the detailed specification for each phase of the ChopWase AI academic project, following the 10-week schedule outlined in the main project documentation.

## Phase Index

| Week | Phase | Document | Key Deliverables |
|------|-------|----------|------------------|
| 1 | Requirements, Architecture, ERD & Repository Setup | [phase-01-requirements-setup.md](phase-01-requirements-setup.md) | SRS, ERD, Docker Compose, FastAPI scaffold, React scaffold |
| 2 | Authentication, Roles, Kitchen Memberships & Catalogue | [phase-02-auth-rbac-catalogue.md](phase-02-auth-rbac-catalogue.md) | JWT auth, RBAC, multi-kitchen seed data, product/cut catalogue |
| 3 | Cut Selection, Cart, Order Placement & Kitchen Assignment | [phase-03-cart-orders-kitchen-assignment.md](phase-03-cart-orders-kitchen-assignment.md) | Cart validation, order creation, kitchen assignment, price snapshots |
| 4 | Kitchen Dashboard & Order Status Workflow | [phase-04-kitchen-dashboard-order-processing.md](phase-04-kitchen-dashboard-order-processing.md) | Kitchen order queue, status transitions, order detail view |
| 5 | Inventory Batches, Transactions, Waste & Alerts | [phase-05-inventory-waste-alerts.md](phase-05-inventory-waste-alerts.md) | Batch management, stock movements, waste recording, alerts |
| 6 | Dish-to-Ingredients & Ingredients-to-Recipes Assistant | [phase-06-recipe-intelligence.md](phase-06-recipe-intelligence.md) | Two-way recipe intelligence, SKU mapping, serving-scale logic |
| 7 | Per-Kitchen Demand Forecasting & Baseline Comparison | [phase-07-demand-forecasting.md](phase-07-demand-forecasting.md) | Demand series, baseline + XGBoost, MAE/WAPE evaluation |
| 8 | Admin Dashboard, Analytics & Integration | [phase-08-admin-dashboard-analytics.md](phase-08-admin-dashboard-analytics.md) | Admin KPIs, CRUD management, audit logs, E2E testing |
| 9 | Security, Usability & Bug Testing | [phase-09-security-testing.md](phase-09-security-testing.md) | Security tests, usability tests, bug fixes, release candidate |
| 10 | Deployment, Report, Slides & Viva Preparation | [phase-10-deployment-report-viva.md](phase-10-deployment-report-viva.md) | Docker deployment, final report, viva slides, user manual |

## Document Structure

Each phase document contains five standardized sections:

1. **Product Requirements Document (PRD)** — Problem, vision, personas, scope, success criteria
2. **Functional Requirements (FR)** — Detailed feature specifications and API contracts
3. **Non-Functional Requirements (NFR)** — Performance, security, scalability, auditability
4. **Operational & Real-World Requirements (ORR)** — Demo setup, data integrity, limitations
5. **UI Design System & Color Palette** — Element-by-element color mapping using the selected warm cream / forest olive / terracotta palette

## Shared Design Tokens

All phases use the unified color palette defined in Phase 1:

| Token | Hex | Usage |
|-------|-----|-------|
| `--bg-canvas` | `#FFFBF5` | Page background (Warm Cream) |
| `--surface-card` | `#F6EAD9` | Containers & sheets (Oatmeal Beige) |
| `--brand-primary` | `#354024` | Forest Olive (CTAs, nav) |
| `--brand-accent` | `#E06D3B` | Terracotta (promos, highlights) |
| `--text-primary` | `#2C1F17` | Espresso Brown (headings, body) |
| `--state-ok` | `#3B6E4C` | Fresh stock, fulfilled |
| `--state-warn` | `#C98A2E` | Near-expiry, warnings |
| `--state-danger` | `#A8382B` | Stockouts, errors, denied |
| `--state-info` | `#3D5A6C` | Audit logs, scheduled states |

## Related Files

- [ChopWase_AI_Complete_Project_Documentation.md](../ChopWase_AI_Complete_Project_Documentation.md) — Master project documentation
- [docs/SRS.md](../SRS.md) — Software Requirements Specification (to be created in Phase 1)
- [docs/architecture.md](../architecture.md) — System architecture (to be created in Phase 1)
- [docs/API.md](../API.md) — API documentation (to be created in Phase 2)
- [docs/test-plan.md](../test-plan.md) — Test plan (to be created in Phase 9)
