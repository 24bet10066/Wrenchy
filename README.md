# Wrenchy

When a technician makes a second trip for the same repair, the shop loses time and the customer waits. Wrenchy connects booking, dispatch and parts tracking for an appliance repair shop in Banda, India.

[Try the dispatch simulator](https://24bet10066.github.io/Wrenchy/) · [Browser checks](https://github.com/24bet10066/Wrenchy/actions/workflows/public.yml) · [ARM64 booking tests](https://github.com/24bet10066/Wrenchy/actions/workflows/vm.yml)

## Follow one repair

1. Leave the appliance on **Air conditioner** and the workload on **Morning**. Kabir ranks first at 97.4. Take him off shift. Meera is next at 76.3.
2. Assign Meera, start the journey, mark arrival and begin diagnosis. Select **Request parts**. The job has to leave the waiting state before it can be completed.
3. Start the repair, complete it and request a revisit. The timeline keeps all nine steps, including the original assignment and the delay.

The simulator uses synthetic jobs and precomputed Java rankings. No booking or SMS goes to a customer.
See the [dispatch scoring](job-service/src/main/java/com/serviceos/job/service/AssignmentEngine.java) and [allowed transitions](shared-lib/src/main/java/com/serviceos/shared/enums/JobStatus.java).

## Deployment evidence

A clean ARM64 install exposed a missing completion photo column in the jobs database. [Migration V6](job-service/src/main/resources/db/migration/V6__add_completion_photo_url.sql) adds it without requiring a photo for older jobs. The [booking check](.github/workflows/vm.yml) now starts nine services, submits a synthetic repair through the private gateway and checks PostgreSQL again after replacing the job service.

The [repair check](scripts/check-repair.sh) sends two requests for the last compressor. One should succeed and the other should return HTTP 422. The database must show zero stock and one ledger entry at the internal price. The check also verifies that a suspended technician, an unapproved technician and one with the wrong skill stay out of the AC dispatch list. It repeats both reads after replacing the services. All fixtures and test ports belong to the disposable CI stack.

The browser check runs daily at 08:11 IST. The disposable booking stack runs on Tuesdays at 07:07 IST and on relevant code changes. These checks do not test live payments, SMS delivery or customer traffic.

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
- **Schema & CI discipline:** Flyway migrations across seven service databases, JUnit 5 and Mockito tests, and path-filtered GitHub Actions builds.
- **Deployment:** The private VM configuration exposes only the gateway on 127.0.0.1. Public routing and TLS require separate setup.

## Trade-offs & Known Limitations

- **Single VM.** Nine JVMs and Kafka share one host. This keeps the topology easy to reproduce but a host failure takes the whole stack down. Measure memory use before choosing a VM.
- **Event publishing.** A database write and a Kafka publish can fail independently. A transactional outbox would let a worker retry a missed event after the database commits.

## Run the private booking stack

Use a dedicated checkout with Java 21, Maven, Docker Compose v2, Bash and OpenSSL. The default Compose file starts infrastructure only. For the full backend, run the following in one shell.

```bash
mvn -B -ntp clean package
umask 077
if [ ! -e .env ] && [ ! -L .env ]; then
  printf 'JWT_SECRET=%s\nPOSTGRES_PASSWORD=%s\n' "$(openssl rand -hex 48)" "$(openssl rand -hex 32)" > .env
fi
docker compose -f compose.vm.yml up -d --wait --wait-timeout 360
docker compose -f compose.vm.yml ps
curl -fsS http://127.0.0.1:8080/actuator/health
```

Keep the same private `.env` across restarts and out of source control. If one already exists, check that both variables are set. The VM stack keeps the service ports private. Use `./health-check.sh` only when running the nine JVMs directly on their local ports. With no SMS provider configured, login reports that verification is unavailable.

Stop the private stack with `docker compose -f compose.vm.yml stop`. Keep the database volume for the next run.
