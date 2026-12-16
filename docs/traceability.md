# Traceability: Reports 1-6 to the app

| Report | Content | Where it appears in the app |
|---|---|---|
| 1 Business discovery | 30-35% return rate, target 12%, sizing as main cause | Weekly report: return-rate trend with 12% target line and 30-35% baseline band |
| 2 Process analysis | PP1 unstructured reasons, PP2 manual review, PP3/PP4 slow grading and hand-offs, PP5 no feedback loop | One structured reason (F01), automatic label, one grade and controlled refund release (F04), weekly report (F06) |
| 3 Requirements | FR-01, FR-02 (status and post-inspection refund), FR-03, FR-04, C-02, NFR-02, NFR-03 | Customer tracking, role-guarded warehouse grading and Support release, audit log, mobile layouts |
| 4 System analysis | Statuses, entities Return Request and Inspection Grade, alternative flows AF-1, AF-4 | Tables `return_requests`, `inspection_grades`, `refunds`; status timeline; blocked request; Damaged to Support queue |
| 5 Product thinking | MVP = F01, F02, F04, F06; F03 deferred | Four promised features, including Support's manual post-inspection refund action |
| 6 Data and KPIs | Queries Q1 and Q2, five KPIs, acceptance criteria, UAT scenario | KPI cards, top size-fit combination, `docs/queries.sql`, demo script |

## Feature to page and file

| Feature | Pages | Backend |
|---|---|---|
| F01 | Orders, New return, Return detail | `ReturnService.create`, `OrderService` |
| F02 | My returns, Return detail | `ReturnService`, `StatusHistoryService` |
| F04 | Inspection queue, Inspect, Grading history, Support queue and one-time refund release | `WarehouseService`, `SupportService` |
| F06 | Weekly report | `ReportService`, `ReportController` |

## Acceptance criteria check (Report 6, section 9)

| Criterion | Evidence |
|---|---|
| F01 exactly one structured reason stored | Radio group, `return_reason` column, validation message |
| F01 eligibility applies the policy | Window check in `ReturnService.create` |
| F01 eligible: label and status Label issued | Return detail page, label card |
| F01 ineligible: no label, blocking rule shown | New return page error panel |
| F04 exactly one valid grade | Unique key, conflict message on second grade |
| F04 Resellable updates availability | `products.stock_available` increases |
| F04 grading creates no refund | Return remains Refund pending until Support action |
| F04 Support releases refund once | Role-guarded endpoint, unique `refunds.return_id`, status history, and audit log |
| F04 Damaged goes to Support | Flagged item appears in Support queue with inspection result |

FR-05 size charts and size recommendations are intentionally outside the Report 5 MVP; the storefront product cards are sample presentation data, not verified product sizing.
