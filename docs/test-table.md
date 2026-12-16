# Test table

API smoke checks were run against an isolated temporary MySQL database and backend before the Support-release change. Retest the updated refund path and the mobile/browser scenarios before the exam.

| ID | Scenario | Expected | Actual | Pass |
|---|---|---|---|---|
| T1 | customer1 returns ORD-DEMO-001 with Too small | Return created, label shown, status Label issued | API created a return with label/tracking data and status LABEL_ISSUED; browser display not checked | API verified; UI pending |
| T2 | customer1 returns the ORD-DEMO-002 item | No label, window rule shown, nothing saved, audit row | API blocked with HTTP 400; no extra return was created; browser message not checked | API verified; UI pending |
| T3 | Submit without selecting a reason | Message "Please select one return reason." | | |
| T4 | Return the same item again | Orders page shows "View return", API gives "A return already exists" | | |
| T5 | customer1 opens a return of customer2 | Access denied page | API returned HTTP 403 for customer1 requesting customer2's return | API verified; UI pending |
| T6 | Customer opens /merchandising/report | Access denied page | | |
| T7 | Simulate carrier drop-off | Status In transit, history row | API advanced the test return to IN_TRANSIT | Pass (API) |
| T8 | Warehouse marks parcel received | Status Awaiting inspection | API receive action succeeded | Pass (API) |
| T9 | Warehouse grades Resellable | Stock +1, status Refund pending, no refund row until Support acts | | |
| T10 | Grade the same return again | Message "This return has already been graded." | | |
| T11 | Grade the ORD-DEMO-004 return Damaged | Appears in Support queue with exception flag and Refund pending | | |
| T12 | Grade a return Refurbish | Held outside sale; Support can release refund after reviewing the grade | | |
| T13 | Open the weekly report after T1-T9 | New return counted, KPIs updated | F06 API included the new TOO_SMALL / Brand A / Denim / M row; KPI and trend endpoints returned data | Pass (API; browser pending) |
| T14 | Support sets the window to 60 days | ORD-DEMO-002 now eligible | | |
| T15 | Refresh, log out and in, restart the backend | Graded status, stock update, refund and audit data persist | | |
| T16 | Run Report 6 Query 1 and Query 2 in the DB client | Brand A Denim M on top, both handling modes listed | | |
| T17 | Open the customer and staff pages at phone width | Usable layout without horizontal page overflow | | |
| T18 | Wrong password at login | Message "Invalid email or password." | | |
| T19 | Support releases a post-inspection refund | Status Refunded, one refund row, audit and status-history records; duplicate release is rejected | | |
