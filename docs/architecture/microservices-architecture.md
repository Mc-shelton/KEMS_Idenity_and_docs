# Microservices Architecture (M1-M8)

## Goals
- Build a scalable backend for `dashboard_v2` with clear domain ownership.
- Use RabbitMQ for asynchronous communication and service decoupling.
- Keep synchronous APIs only for immediate request-response use cases.

## Service Boundaries

| Service | Code | Core Responsibilities | Primary Storage |
|---|---|---|---|
| Identity Service | M1 | Authentication, authorization, OTP, token verification, service-to-service identity checks | PostgreSQL + Redis |
| Onboarding/Profile Service | M2 | Registration flow, KYC workflow orchestration, subscriptions lifecycle | PostgreSQL |
| Notification Service | M3 | SMS, email, WhatsApp, calls, push notifications | PostgreSQL/Redis (delivery state) |
| Bridge Service | M4 | External integrations (Mpesa, banks, ISP, AI token providers) | PostgreSQL |
| Voter Service | M5 | Live tally, inventory, whistleblowing, forms | PostgreSQL + cache |
| Storage Service | M6 | Files, images, form uploads, KYC docs metadata and retrieval | Object storage + metadata DB |
| AI Service | M7 | AI workflows, summarization, assistant actions, model routing | Vector DB + relational metadata |
| Wallet Service | M8 | Wallet ledger, settlements, transaction orchestration | PostgreSQL (ACID ledger) |

## Communication Model
- `HTTP/gRPC` for user-facing and strict low-latency operations.
- `RabbitMQ` for domain events and async processing.
- `RPC over RabbitMQ` only for internal service lookups where HTTP coupling is undesirable.

## Core Architectural Principles
- Database per service (no direct cross-service database reads).
- Contracts-first messaging (versioned event schemas).
- Idempotent consumers (safe retries).
- Outbox pattern for reliable event publication from DB transactions.
- Correlation IDs propagated across all service calls and messages.

## Cross-Cutting Infrastructure
- API Gateway: entrypoint for frontend/web/mobile traffic.
- Service discovery/config: environment-based for now, service registry when scaling.
- AuthN/AuthZ: centralized in M1; other services trust signed tokens + identity RPC.
- Observability: structured logs, traces, metrics, DLQ alarms.
- Secrets: centralized secret manager (do not hardcode credentials in code/docs).

## Data Flow (High Level)
1. User authenticates through M1.
2. M1 emits identity events (`identity.user.created`, `identity.auth.otp.verified`).
3. M2 consumes identity events for onboarding state progression.
4. M3 consumes notification jobs/events to deliver messages.
5. M8 and M4 exchange financial events for disbursement and settlement.
6. M5 consumes relevant verification and access events for protected election workflows.

## Initial Deployment Shape
- Start with `identity_service` as the first production-grade service.
- Add RabbitMQ broker, Redis, and PostgreSQL in docker-compose/local environments.
- Introduce standard message envelope and routing keys now to avoid refactors later.
