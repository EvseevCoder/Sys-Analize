# OF-DIS-01 — discovery, v1 (учебный)
Цель: снизить обращения об отменах на 100 заказов, baseline/target согласовать.
Вводная: продажам нужна самостоятельная отмена, логистика не допускает её после передачи. Сейчас оператор вручную инициирует возврат.
## Stakeholders
PO — A по бизнес-правилу и scope; SA — R по описанию, Delivery/Payment/QA/Support/IB — C; разработка — R по реализации.
## Вопросы
| ID | Вопрос | Владелец | Статус / решение |
|---|---|---|---|
| Q1 | Когда отмена допустима? | PO+Delivery | Для baseline PAID до передачи; NEW отдельно CR-02 |
| Q2 | Кто подтверждает передачу? | Order/Delivery | Delivery запрашивает атомарное разрешение у Order |
| Q3 | Можно частичный возврат? | PO+Payment | Out MVP |
| Q4 | Что значит timeout Payment? | Payment | Unknown, сверка по opId |
| Q5 | Срок возврата? | Payment | Open, подтвердить SLA |
| Q6 | ПДн и сроки? | ИБ/юрист | Open, согласовать |
## AS-IS / TO-BE
AS-IS звонок → проверка склада → ручной refund → ответ.
TO-BE запрос владельца → guard → 202 pending → refund event → GET status.
Scope: full cancellation PAID only, RUB. Out: partial, NEW, after handover. Unknown: provider SLA и retention.
## Решения / риски
D1 202 async instead of waiting for provider; owner PO/architect, учебное согласование.
R1 race transfer/cancel — atomic expected status, test concurrency. R2 delayed refund — owner Payment, reconciliation/alert. R3 legacy client enum — compatibility review.
Следующее действие: SA оформить FR, state, OpenAPI; Payment/Delivery подтвердить contract; QA AC.
