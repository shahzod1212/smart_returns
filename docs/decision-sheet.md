# Decision sheet

| Decision | Value | Source |
|---|---|---|
| Return window | 14 days after delivery, stored in `app_settings` and editable on the Support page | C-02 |
| Ineligible request | No return record, no label, the blocking rule is shown, an `audit_log` row is written | FR-01, AF-1 |
| Missing reason | Blocked with the message "Please select one return reason." | FR-01 |
| Duplicate request | Only one open return per order item | FR-01 |
| Refund | After any recorded warehouse grade, Support explicitly releases the refund once; payment execution is simulated and there is no instant refund | FR-02, NFR-02; Report 5 trade-off, F03 excluded |
| Refurbish | Grade saved, item held outside sale, status becomes Refund pending; Support reviews before release | Report 4 leaves inventory handling open |
| Damaged | Grade saved, return is flagged in the Support queue and remains Refund pending until Support decides | FR-03, AF-4 |
| Grades | Exactly one per return (unique key on `inspection_grades.return_id`) | FR-03 |
| Carrier | Simulated with two buttons: customer drop-off, warehouse parcel received | Report 5 (no live carrier webhook) |
| Roles | CUSTOMER sees only own data, WAREHOUSE grades, SUPPORT sees queue and rules, MERCHANDISING sees the report | NFR-02 |
| Audit | Blocked requests, refund releases, window changes | NFR-02 |
| Mobile | Responsive customer and staff layouts; phone-width browser rehearsal still required | NFR-03 |
