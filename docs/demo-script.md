# Demo script (about 6 minutes)

Before the exam: run the reset script, start DB, backend and frontend, open the DB client with `return_requests` visible, log in once to test.

| Time | Who | What to show |
|---|---|---|
| 0:00 | Speaker 1 | Problem: 30-35% return rate, target about 12%, manual Support work, no sizing feedback (Reports 1-2) |
| 0:30 | Speaker 2 | Log in as customer1. Orders page. Open ORD-DEMO-001 and submit "Too small". Show the label and the status Label issued |
| 1:30 | Speaker 2 | Exception: open the ORD-DEMO-002 item, submit, show the blocked message and that no label was created |
| 2:00 | Speaker 2 | Return detail: click "Simulate carrier drop-off" (say it is simulated), status In transit |
| 2:30 | Speaker 3 | Log in as warehouse. Mark parcel received. Inspect, choose Resellable, confirm. Show status Refund pending and the item back in stock |
| 3:15 | Speaker 4 | Log in as Support. Review the graded item and click Release refund. Show the confirmation, Refunded status, and one-time action |
| 3:45 | Speaker 4 | Persistence: refresh, log out and in. Switch to the DB client and show the new rows in `return_requests`, `inspection_grades`, `refunds`, and `audit_log` |
| 4:15 | Speaker 5 | Log in as merch. Weekly report: the new return is counted, KPI cards, top combination Brand A Denim M, charts |
| 5:00 | Speaker 5 | Access denied: customer1 opens a customer2 return |
| 5:20 | Speaker 5 | Planned vs built: four MVP features built; carrier scan and payment are simulated; live integrations, verified size charts, and size advisor are deferred |
| 5:45 | Speaker 5 | Next steps: real carrier/payment integration, confirm exception decisions with Support/Finance, complete size-chart workflow, KPI baseline comparison |

Backup demos if time is left: Damaged to the Support queue (ORD-DEMO-004), window change to 60 days.
