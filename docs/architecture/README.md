# KEMS Backend Architecture Docs

This folder defines the backend architecture for `dashboard_v2` using microservices and RabbitMQ.

## Documents
- `microservices-architecture.md`: End-to-end architecture for M1-M8.
- `identity-service-architecture.md`: Identity service (M1) design and APIs.
- `rabbitmq-topology.md`: Queue/exchange design, routing keys, retries, and DLQ pattern.
- `implementation-plan.md`: Delivery phases from Identity-first to full platform.

## Current Scope
Phase 1 starts with **M1 Identity Service**, while designing contracts for all other services so they can integrate without breaking changes.
