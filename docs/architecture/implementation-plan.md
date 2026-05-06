# Implementation Plan

## Phase 1 (Now): Identity Service First
- Stabilize M1 contracts and APIs.
- Wire RabbitMQ bootstrap and RPC consumers in `identity_service`.
- Publish identity domain events from critical controller actions.
- Add local infra support: RabbitMQ + Redis + PostgreSQL wiring.

## Phase 2: Onboarding + Notification
- M2 consumes `identity.user.created` and manages KYC/subscription state machine.
- M3 consumes notification events and centralizes delivery channels.
- Move OTP email/SMS delivery to M3 while M1 remains verification authority.

## Phase 3: Wallet + Bridge
- M8 ledger and transaction orchestration.
- M4 adapters for Mpesa/banks/ISP/AI token providers.
- Introduce compensating transactions and settlement reconciliation queues.

## Phase 4: Voter + Storage + AI
- M5 business workflows (tally, inventory, whistleblowing, forms).
- M6 file/document services with secure access controls.
- M7 AI workflows with guardrails, rate limiting, and auditing.

## Platform Hardening
- Centralized auth policy enforcement and RBAC checks.
- End-to-end tracing and alerting.
- Canary deployments and rollback playbooks.
- Contract versioning policy (`v1`, `v2`) and deprecation windows.
