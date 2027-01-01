# OrderFlow — NFR и access matrix v1 (учебные цели)
| ID | Metric / target | Profile / measurement | Owner / verification |
|---|---|---|---|
| NFR-01 | p95 cancel POST ≤500 ms | 50 rps, body 2 KiB, 30 min; exclude agreed 4xx | QA/Order, load TC-09 |
| NFR-02 | pending age >10 min alert | durable operation acceptedAt→now, window/owner | Payment/Order monitor & runbook |
| NFR-03 | No duplicate confirmed refund per opId | concurrent retry + replay + timeout | Payment; TC-03/04/05 |
| NFR-04 | Audit admin actions | actor/opId/action/reason/time/outcome, no secrets | IB/support; access and audit tests |
Не подтверждённые цели: refund end-to-end availability/time, RTO/RPO, retention, alert threshold согласовать.
## Access matrix
| Actor | Action | Condition | Result |
|---|---|---|---|
| Client | GET order | authenticated, own order | 200 status; foreign 404 |
| Client | POST cancel | own, PAID before transfer | 202; invalid status 409 |
| Support | Investigate | scoped role/assigned context | minimum data + audit; no unsanctioned mutation |
| Payment service | result publish | service identity, topic ACL | verified payload / eventId |
## Data inventory
Order customerId (identity), orderId/status/amount; Delivery address/phone limited purpose; operational logs only opId/correlation/code, no raw contact/card/token.
Purpose, legal basis, recipients/location/retention/deletion, applicable 152-ФЗ and sector rules to approve with юрист/ИБ. No legal conclusions from this document.
