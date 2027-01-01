# OF-INT-01: Order → Payment / Payment → Order, v1
Цель: возврат оплаты при полной отмене заказа PAID.
Producer Order отправляет CancelRequested (команда с operationId), Payment возвращает RefundSucceeded или окончательный RefundFailed (факт).
Kafka topics: cancel.requested.v1, refund.result.v1; ключ orderId; порядок только в partition. Владельцы: Order / Payment.
Триггер: транзакция FR-01 commit + outbox; relay публикует at-least-once.
Получатель Payment дедуплицирует operationId и проверяет сумму по собственному факту успешной оплаты. Внешний возврат с тем же ключом провайдера.
Order хранит inbox eventId UNIQUE вместе с transition; проверяет operationId и aggregateVersion источника. Устаревший результат не регрессирует терминальный статус. Gap → сверка.
Payload refund.result:
{"eventId":"e-7","type":"RefundSucceeded","schemaVersion":1,"occurredAt":"2026-01-01T10:00:00Z","orderId":1,"operationId":"op-1","amountMinor":100,"currency":"RUB","aggregateVersion":3,"correlationId":"r-9"}
Схема: eventId/opId/correlationId string; orderId positive integer; amountMinor nonnegative integer; currency RUB; version positive integer; timestamp ISO8601 UTC. Обязательные поля; версия схемы 1.
Ошибки: временные retry backoff+jitter, предел согласовать; постоянные/DLQ; ручной replay после исправления с тем же id. Timeout оставляет pending. Сверка запроса статуса у Payment по operationId.
SLA: NFR-01 POST не ждёт Payment. Pending age >10 мин — алерт; сроки подтверждения/retention/лимиты согласовать с командами.
Auth: service identity, ACL topics; TLS; аудит без секретов.
Совместимость: optional добавления при tolerant reader; тип/семантика breaking → новая версия; согласовать registry.
Проверки: один эффект при дубле, late event, timeout, invalid payload, DLQ replay; trace TC-03..05.
