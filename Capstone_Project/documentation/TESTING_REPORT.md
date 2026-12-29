# Automated Testing & QA Report

## 1. Execution Summary
All automated unit, integration, security, validation, Resilience4j circuit breaker, TypeScript, and React component test suites were executed directly in this workspace after final code edits.

| Suite | Scope & Tooling | Result |
| :--- | :--- | :--- |
| **Backend (`mvn -f backend\pom.xml test`)** | 10 Spring Boot modules (JUnit 5, Mockito, MockMvc, Spring Security Test, H2 in-memory DB, Resilience4j) | **15 tests run, 0 failures, 0 errors, 0 skipped** |
| **Frontend TypeScript (`tsc --noEmit`)** | Strict type checking across `frontend/src/**` | **0 errors** |
| **Frontend Jest / RTL (`npm --prefix frontend test`)** | Component, validation, auth redirect, cart summary, RBAC route tests | **4 passed, 4 total** |
| **Frontend Production Build (`npm --prefix frontend run build`)** | Optimized CRA production bundle | **Compiled successfully** |

---

## 2. Backend Test Breakdown (15 / 15 Passing)

| Module | Test Class | Tests | Verified Behaviors |
| :--- | :--- | :---: | :--- |
| `discovery-server` | `DiscoveryServerApplicationTests` | 1 | Eureka Server Spring context loads cleanly |
| `api-gateway` | `ApiGatewayApplicationTests` | 3 | Rejects unauthenticated protected routes (`401`), permits public GET catalog routes, propagates `X-User-Email` & `X-User-Role` headers |
| `auth-service` | `AuthServiceApplicationTests` | 2 | Customer registration (`CUSTOMER`), login, `/api/auth/me`, profile update, BCrypt password change, Admin RBAC (`403` for customer, `200` for admin), user status toggle, `400` validation errors |
| `product-service` | `ProductServiceApplicationTests` | 2 | Category filtering, `/api/products/paged`, Admin-only product creation (`403` vs `201`) with multi-image gallery, Wishlist IDOR protection (`403`), Product reviews & rating updates |
| `cart-service` | `CartServiceApplicationTests` | 1 | Authoritative backend pricing (client spoofed price ignored), `SAVE10` promo calculation, IDOR `403`, insufficient stock `409`, Resilience4j fallback `503` |
| `order-service` | `OrderServiceApplicationTests` | 2 | Idempotent order placement (`idempotencyKey`), Kafka `payment.successful` -> `CONFIRMED`, `order.shipped` -> `SHIPPED`, IDOR `403`, Admin analytics, and **Resilience4j `CLOSED` → `OPEN` → `HALF_OPEN` → `CLOSED` verification** |
| `payment-service` | `PaymentServiceApplicationTests` | 1 | Simulated `UPI` payment (`SUCCESSFUL` + `payment.successful` event), simulated failure (`FAILED` + `payment.failed` event), Admin-only refund (`403` vs `200` `REFUNDED`) |
| `inventory-service` | `InventoryServiceApplicationTests` | 1 | Atomic `/reserve`, oversell `409 Conflict`, `/release`, Kafka `order.placed` deduction, and `inventory_history` audit trail |
| `delivery-service` | `DeliveryServiceApplicationTests` | 1 | Delivery creation, IDOR `403` block, and 5-stage progression (`PREPARING` → `DISPATCHED` → `IN_TRANSIT` → `OUT_FOR_DELIVERY` → `DELIVERED`) |
| `notification-service` | `NotificationServiceApplicationTests` | 1 | Kafka event parsing, DB persistence, SHA-256 deduplication, mark-as-read (`readFlag=true`), and IDOR `403` block |

---

## 3. Infrastructure-Blocked / Simulated Boundaries
- **MySQL 8 & Live Kafka Broker**: Unit/integration tests run against H2 in-memory databases (`test` profile) with `KafkaTemplate` mocked or Kafka listener auto-startup disabled (`spring.kafka.listener.auto-startup=false`), because Docker Desktop was stopped during test execution. Live Kafka broker messaging requires running `docker compose up` or a local Kafka broker on `:9092`.
- **Payment Provider**: Uses a sandbox adapter (`CARD`, `UPI`, `NETBANKING`) with no card number or CVV storage.
