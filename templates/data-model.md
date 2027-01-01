# Logical data model v1
Customer (id PK, authSubject UNIQUE NOT NULL)
Order (id PK, customerId FK NOT NULL, status NOT NULL, totalMinor integer ≥0, currency RUB, version integer ≥0)
OrderItem (id PK, orderId FK NOT NULL, productId, qty >0, unitPriceMinor ≥0 snapshot)
Cancellation (operationId PK, orderId FK UNIQUE, actorId, reason, key, payloadHash, acceptedAt; scope uniqueness on actorId+orderId+key)
PaymentAttempt (id PK, orderId logical reference to external Order, providerRef UNIQUE, amountMinor ≥0, currency, status)
Outbox (eventId PK, aggregateId, payload, createdAt, publishedAt nullable)
Inbox (eventId PK, processedAt)

Cardinality: Customer 1 : 0..N Order; Order 1 : 1..N OrderItem; Order 1 : 0..1 Cancellation (v1); Order 1 : 0..N PaymentAttempt (across service boundary, logical, not physical FK).
Order source of truth for order_{status}; PaymentAttempt for payment facts. No direct cross-service FK.
Allowed order states: NEW, PAID, SHIPPED, CANCEL_PENDING, CANCELLED, CANCEL_FAILED.
Transitions: NEW→PAID on confirmation; PAID→SHIPPED on transfer authorization; PAID→CANCEL_PENDING on accepted cancel; CANCEL_PENDING→CANCELLED on confirmed refund; →CANCEL_FAILED on definitive failure. Terminal for v1 automatic flow. Manual remediation separate.
Money: integer minor units, RUB; sums validated against order snapshot and payment facts. Version used in atomic guard.
Privacy: customerId references account; address/phone owned by Delivery, retention and legal basis to agree.
Physical design: DBA validates PostgreSQL types, query plans, indexes for customerId + time, unique idempotency, and outbox polling.
