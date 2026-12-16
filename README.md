# Smart Returns & Size Guidance System: MVP

INF 407 Team 16. Working MVP of the four features promised in Report 5: F01 Self-Service Return Portal, F02 Return Status Tracker, F04 3-Tier Warehouse Grading with Support-controlled post-inspection refunds, F06 Weekly Return Reason & Sizing Report.

Stack: React 18 + Vite + Tailwind + Recharts, Spring Boot 3.2 (Java 17), MySQL 8, Flyway migrations, JWT login with roles.

## Requirements

- Docker (for MySQL), JDK 17+, Maven 3.9+, Node.js 18+

## Start

1. Database: `docker compose up -d` (wait until the container is healthy)
2. Backend: `cd backend && mvn spring-boot:run` (Flyway creates the tables and loads the test data on first start)
3. Frontend: `cd frontend && npm install && npm run dev`
4. Open http://localhost:5173
5. API documentation (Swagger): http://localhost:8080/swagger-ui.html

The database is exposed on host port 3307 to avoid colliding with a locally installed MySQL server. The backend defaults match this Compose setup and use the non-root `returns_user` account. To override them, set the variables shown in `.env.example` in the backend process environment. The default JWT key is for local demo use only; set `JWT_SECRET` to a long random value outside the demo.

## Test accounts (test data only, password `Demo123!`)

| Role | Email |
|---|---|
| Customer | customer1@demo.test |
| Customer (second, for the access-denied demo) | customer2@demo.test |
| Warehouse | warehouse@demo.test |
| Support | support@demo.test |
| Merchandising | merch@demo.test |

## Demo orders for customer1

| Order | Purpose |
|---|---|
| ORD-DEMO-001 | Happy path (Brand A Denim, size M, delivered 3 days ago) |
| ORD-DEMO-002 | Out-of-window exception (delivered 45 days ago). Raise the window to 60 days on the Support page to make it eligible |
| ORD-DEMO-004 | Damaged / Support queue demo |

customer2 owns the return of ORD-DEMO-003. Opening it as customer1 gives access denied.

## Reset the demo data

Linux/macOS: `scripts/reset-demo.sh`. Windows: `scripts\reset-demo.bat`.
This deletes all returns, grades, refunds and history, restores stock and the 14-day window, and reloads the seed data with dates relative to now. Run it before every rehearsal and just before the exam.

## Where data is stored (show this in the exam)

MySQL database `smart_returns` (user `returns_user`, password `returns_pass`, host port 3307). Main tables: `return_requests`, `inspection_grades`, `refunds`, `return_status_history`, `audit_log`, `products`, `orders`. The Report 6 queries are in `docs/queries.sql` and run unchanged.

## Project map

| Path | Content |
|---|---|
| `backend/` | Spring Boot API: entities, repositories, services, controllers, security, Flyway migrations, unit tests |
| `frontend/` | React app: 12 pages, shared components, API layer |
| `scripts/` | `generate_seed.py` (creates V2, V3 and reset SQL), reset scripts |
| `docs/` | Decision sheet, traceability to Reports 1-6, test table, demo script, Q&A preparation, diagrams |

## Report vocabulary used everywhere

Reasons: too small, too large, fit, defect, not as described. Statuses: Requested, Label issued, In transit, Awaiting inspection, Refund pending, Refunded, Rejected, Closed. Grades: Resellable, Refurbish, Damaged.

## Not in the MVP (Report 5, deliberately deferred)

F03 carrier-scan instant refund, advanced F05 exception resolution/recovery, F07 verified size chart, F08 size advisor. Support's MVP action records the post-inspection refund; other exception decisions are not implemented because the reports leave those business decisions open.

## Honest limits

- The carrier scan is simulated with a button; refunds are manually released by Support after warehouse inspection. There is no live carrier or payment integration.
- Seed data is generated test data, not evidence of real results.
