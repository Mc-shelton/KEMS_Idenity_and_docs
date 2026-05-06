# Features
# (M1) Identity Service
- Authentication & authorization
- OTP verifications
- Access Control
- Identity event publication (RabbitMQ)
- Internal RPC queues for cross-service identity checks

# Architecture Docs
- `./architecture/README.md`
- `./architecture/microservices-architecture.md`
- `./architecture/identity-service-architecture.md`
- `./architecture/rabbitmq-topology.md`
- `./architecture/implementation-plan.md`


# TODOS AND PREDEPS
- Log password resets on the logging system


# Auth Service Variables:
1. electral units - counties, constituencies, wards, polling stations
3. users 
4. roles: [voters, agents, admins, candidates, candidate functions]
5. Tokens