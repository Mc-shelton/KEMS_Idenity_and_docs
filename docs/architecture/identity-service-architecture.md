# Identity Service Architecture (M1)

## Scope
M1 is the trust boundary for the platform. It owns:
- Authentication and authorization
- OTP issuance and verification
- Token signing and validation
- Identity verification request lifecycle (integration-ready)

## Existing Stack
- Runtime: Node.js + Express + TypeScript
- Data: Prisma + PostgreSQL
- Cache/ephemeral state: Redis
- Messaging: RabbitMQ (`amqplib`)

## API Surface (Current + Target)

### Current endpoints in `identity_service`
- `GET /identity_service/accounts/otp`
- `GET /identity_service/accounts/otp/verify`
- `POST /identity_service/accounts/user`
- `GET /identity_service/accounts/user`
- Additional role/app/access endpoints under `/identity_service/accounts/*`

### Target endpoint posture (next increment)
- Keep current routes for backward compatibility.
- Add explicit versioned routes (`/identity_service/v1/auth/*`) for cleaner contracts.

## Internal Components
- `controllers`: request validation, transport mapping
- `services`: business logic (users, roles, auth)
- `repositories`: DB access via Prisma
- `services_layer/auth`: utilities + OTP mechanisms
- `rabbitmq`: async integration contracts and RPC consumers

## RabbitMQ Responsibilities in M1
M1 will expose internal RPC queues for other services to:
- Fetch a user by ID
- Fetch users in bulk
- Verify auth token

M1 will also publish identity domain events such as:
- `identity.user.created`
- `identity.auth.otp.requested`
- `identity.auth.otp.verified`
- `identity.user.deleted`

## Security Model
- JWT signed by M1 only.
- Service-to-service calls use API key + service header and/or RabbitMQ private network.
- OTP values stored in Redis with TTL (recommended 5-10 minutes).
- Sensitive operations require audit logging and correlation IDs.

## Reliability Patterns
- Retries for transient RabbitMQ failures.
- Dead letter queues for poison messages.
- Idempotency key check for create-user and delete-user events.
- Graceful shutdown closes RabbitMQ channels and HTTP server cleanly.

## Integration Points with Other Services
- M2 Onboarding consumes `identity.user.created`.
- M3 Notification can consume `identity.auth.otp.requested` if moved out of-process.
- M5 Voter and M8 Wallet call M1 token verification RPC for protected workflows.
- M4 Bridge handles external ID verification providers; M1 keeps verification state as source of truth for auth gating.
