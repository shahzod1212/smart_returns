# Q&A preparation

| Question | Short answer |
|---|---|
| Why is F03 (instant refund) not included? | Fraud and loss risk for empty or swapped parcels (EC-01), unverified carrier scan reliability (A-01), payment retry handling (EC-02) and no Finance thresholds (BR-02). Report 5 trade-off decision |
| What is simulated? | Carrier scan and payment execution are not integrated. A customer button advances the demo to In transit; after warehouse grading, Support explicitly releases and records the refund in the database. |
| Where is the data saved? | MySQL database `smart_returns`: `return_requests`, `inspection_grades`, `refunds`, `return_status_history`, `audit_log` |
| How do you enforce one grade per return? | Unique key on `inspection_grades.return_id` plus a check in `WarehouseService.grade` |
| How do you enforce one refund per return? | The Support action locks the return, checks the current status and refund record, and the database enforces a unique `refunds.return_id`; the release is written to status history and `audit_log`. |
| How do you enforce the return window? | `ReturnPolicy.isWithinWindow` in `ReturnService.create`, window stored in `app_settings`, editable by Support |
| How do roles work? | JWT with a role claim, `SecurityConfig` restricts routes by role, `ReturnService.loadOwned` rejects other customers' returns with 403 |
| How are KPIs computed? | `ReportService` with SQL on `return_requests`, `orders`, and `inspection_grades`. Order return rate compares delivered orders and returned delivered orders from the same delivery-date cohort; recent cohorts can still be within the return window, so treat them as provisional. Restock rate is resellable grades with a recorded restock timestamp divided by all resellable grades. Other return KPIs use return requests or grades recorded in the selected period. |
| How is the weekly report built? | Group by reason, brand, category, size over the last 7 days, same logic as Report 6 Query 1 |
| Does the MVP measure Support ticket volume? | No. It records self-service versus support-assisted return handling, but does not integrate a Support ticket system. Ticket-volume reduction needs ticket data and a pre-launch baseline. |
| How do you know the solution works? | Verification against acceptance criteria (test table) and validation through the UAT scenario and KPIs from Report 6 |
| What did you change from the plan? | Support now has a one-time, audited post-inspection refund release. Refurbish stock remains held outside sale; the reports do not define its final inventory handling. Carrier/payment integrations remain simulated. |
| What would you do next? | Real carrier/payment integration, validate damaged-item and payment-failure decisions with Support/Finance, complete approved size charts and advisor, baseline comparison of KPIs |

Practice one small live change per member, for example: add a return reason (enum, constants, radio group), change the default window, add a column to the weekly table, rename a status label.
