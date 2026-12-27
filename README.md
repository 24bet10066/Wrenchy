# Wrenchy

Backend and operations platform built around the real workflows of **SK Electronics** (est. 1991, Banda, UP)—an appliance repair and spare-parts business handling ~80 monthly repair jobs, 4 field technicians, ~250 spare-part SKUs, and parts sales to ~200 freelance technicians.

[Try the dispatch simulator](https://24bet10066.github.io/Wrenchy/)

Change the workload or available technicians, then take a sample repair through completion and a revisit. The simulator uses rankings from the Java assignment engine and makes no real bookings.

Customer site: `wrenchy.in`

## Architecture

9 Spring Boot 3.3 services (Java 21) behind a Spring Cloud Gateway, backed by PostgreSQL 16, Redis 7, and Apache Kafka 3.7, with a React (Vite + Tailwind) frontend for admin operations, customer booking, and technician workflows.

- **api-gateway** — JWT validation, Redis-backed rate limiting, request logging, routing
- **auth-service** — Hashed OTP login (expiry + attempt limits), JWT access/refresh tokens, RBAC, token blacklisting
- **job-service** — 10-state repair lifecycle FSM with audit history, priority-queue dispatch engine, invoicing
- **parts-service** — Inventory ledger, Trie + PostgreSQL full-text parts search, technician credit tiers, weekly EWMA reorder alerts
- **customer-service** — Customer profiles, appliance records, AMC opportunity scheduler
- **technician-service** — Technician profiles, availability, skill and trust scoring
- **payment-service** — Payment recording and settlement events
- **notification-service** — Kafka consumers dispatching WhatsApp/SMS alerts with cooldown controls
- **analytics-service** — Event-driven daily job metrics, technician performance, and inventory snapshots

Services communicate synchronously over REST (OpenFeign) where immediate reads are required (such as dispatch lookup) and asynchronously across 9 Kafka topics for side effects (notifications, analytics, reorder alerts).

## Key Engineering Details

- **Enforced job lifecycle:** Repair jobs follow a 10-state finite state machine (`JobFSM`) with persisted transition history.
- **Weighted technician dispatch:** Priority-queue scoring weighted on skill (50%), workload (30%), and trust score (20%).
- **Credit & inventory controls:** Technician trust scores map to credit-limit tiers; parts search combines an in-memory Trie with PostgreSQL full-text search fallback.
- **Schema & CI discipline:** 23 Flyway migrations across 7 service databases, 100+ JUnit 5 and Mockito tests, and path-filtered GitHub Actions CI that builds only modified services.
- **Deployment:** Single Microsoft Azure VM running Docker Compose, Caddy for automatic HTTPS, and Cloudflare for DNS.

## Trade-offs & Known Limitations

- **Single-VM microservices:** Splitting into 9 services was a deliberate learning choice to practice service boundaries and Kafka event decoupling. Hosting all services on one Azure VM via Docker Compose keeps hosting costs minimal; for real multi-shop production traffic, this would move to managed PostgreSQL/Kafka and container orchestration (or consolidate into a modular monolith first).
- **Event publishing reliability:** Service state updates and Kafka event publishing currently execute without a transactional outbox table. Adding an outbox pattern is the primary reliability upgrade needed before high-throughput use.

## Run Locally

```bash
cp .env.example .env
docker compose up -d
./health-check.sh
```
