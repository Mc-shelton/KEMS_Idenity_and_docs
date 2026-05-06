# RabbitMQ Topology and Message Contracts

## Exchange Plan
- `kems.events` (topic): domain events between services.
- `kems.commands` (topic): command-style async tasks.
- `kems.dlx` (topic): dead-letter routing.

## Identity Queues (M1)
- `identity.rpc.user.by_id`
- `identity.rpc.user.bulk_by_id`
- `identity.rpc.auth.verify_token`
- `identity.rpc.approvers.finance`

These queues are RPC-friendly and return response payloads using `replyTo` + `correlationId`.

## Routing Keys (Initial)
- `identity.user.created.v1`
- `identity.user.deleted.v1`
- `identity.auth.otp.requested.v1`
- `identity.auth.otp.verified.v1`
- `identity.auth.login.requested.v1`

## Standard Message Envelope
```json
{
  "event": "identity.user.created.v1",
  "version": "v1",
  "timestamp": "2026-05-05T10:00:00.000Z",
  "correlation_id": "uuid",
  "source": "identity_service",
  "payload": {}
}
```

## Retry and DLQ
- Queue configuration includes dead-letter exchange (`kems.dlx`).
- Consumers `nack(requeue=false)` after max retry threshold.
- Retried message count tracked in `x-retry-count` header.
- DLQ consumers send alerts and provide replay tooling.

## Delivery Guarantees
- At-least-once delivery.
- Consumers must be idempotent.
- Use durable queues and persistent messages for critical events.

## Observability
- Log `correlation_id`, queue, routing_key, consumer name, latency.
- Emit metrics for:
  - publish failures
  - consumer failures
  - DLQ depth
  - message processing latency
