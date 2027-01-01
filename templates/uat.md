# UAT — OrderFlow v1 (учебная приёмка)
Owner PO, participants support and customer representative, QA records evidence. Synthetic test users and orders only.
| Scenario | Given | When | Expected | Result |
|---|---|---|---|---|
| UAT-01 | owner PAID before transfer | request cancel | acceptance pending visible; final after verified refund | not executed |
| UAT-02 | owner SHIPPED | request cancel | refusal explanation; no refund | not executed |
| UAT-03 | provider unavailable | accepted cancel | pending, support can find opId, no false success | not executed |
| UAT-04 | same key | retry | same operation, no duplicate effect | not executed |
Additional technical evidence: AC/TC 01–10, concurrency, auth/no PII leaks, load profile, integration resilience.
Go/no-go: any double refund, unauthorized access, lost data or unhandled critical state = no-go. Other defects only by approved business decision. Test result not claimed until executed; training project.
## Portfolio review
Goal/scope, rules, context/process/sequence/state/ER, OpenAPI, integration/mapping, failure/NFR/access, AC/trace, release/ADR. Walk end-to-end and change CR-02 impact.
