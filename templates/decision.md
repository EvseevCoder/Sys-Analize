# ADR-OF-01 — отмена асинхронно
Статус: согласован в учебном baseline v1. Owner: Product + Architecture.
## Context
Refund provider may take minutes; acceptance target p95≤500ms at 50rps (hypothesis). Timeout is unknown result. Full cancellation only PAID before transfer.
## Alternatives
A: sync wait provider. Простая UX final response при быстром SLA, но provider failure and timeout propagate; всё равно нужен idempotent retry.
B: 202 + durable outbox/job + status/reconciliation. Устойчивое принятие, latency independent of final outcome; pending and monitoring needed.
## Decision
Выбрано B. Order commits operation/CANCEL_PENDING/outbox together; Payment confirms fact later; client GET state. Kafka chosen as учебный пример log/multiple consumers; durable DB job also valid when one handler.
## Consequences
Status UX, ack/dedup, failure matrix, reconciliation and alert. No claim exactly-once external effect.
## Validation / revisit
Contract tests + load profile + crash scenarios + reconciliation. Revisit mechanism if provider SLA/consumer count/operational cost change.
