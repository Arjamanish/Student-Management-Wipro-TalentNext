# Northstar Commerce — Online Shopping & E-Commerce Platform

### Wipro TalentNext | Full-Stack Development Capstone Project

Northstar Commerce is a full-stack, microservices-based Online Shopping and E-Commerce Platform engineered to deliver a complete retail storefront experience alongside a role-based enterprise operations console.

Built with **Java 21, Spring Boot 3, Spring Cloud, React 19, TypeScript, MySQL 8, Apache Kafka, and Resilience4j**, the application implements end-to-end customer shopping, authoritative cart pricing, idempotent order placement, simulated payment processing, optimistic inventory reservation, 5-stage shipment tracking, product reviews, and asynchronous event notifications.

---

## Main Features

### 1. Customer & Admin Authentication, JWT Security & RBAC

Implemented through `auth-service` and the centralized Spring Cloud API Gateway (`JwtValidationFilter`) with defense-in-depth JWT verification across every downstream service.

- Customer self-service registration (`CUSTOMER` role) and login.
- Relational `roles` and `user_roles` model alongside BCrypt password hashing (`BCryptPasswordEncoder`).
- HS256 JWT generation carrying `sub` (email), `role` (`CUSTOMER` / `ADMIN`), and `userId` claims.
- Customer profile management (`GET/PUT /api/users/me`) and password change (`PUT /api/users/me/password`).
- Administrator-only user directory and account activation/deactivation (`GET /api/users`, `PUT /api/users/{id}/status`).
- Gateway and per-service `JwtAuthFilter` enforcement with `401 Unauthorized` and `403 Forbidden` handling.
- Strict IDOR ownership checks (`JwtAuthFilter.isOwnerOrAdmin`) preventing cross-customer access to carts, wishlists, orders, payments, deliveries, and notifications.

### 2. Product Catalog, Categories, Search & Reviews

- Full product and category CRUD restricted to `ADMIN` (`POST/PUT/DELETE /api/products`, `/api/categories`).
- Normalized `product_images` gallery table supporting multi-image product views.
- Keyword search (`q`), category filtering, minimum/maximum price bounds, sorting (`price_asc`, `price_desc`, `rating`, `name`), and server-side pagination (`/api/products/paged`).
- Product availability status (`ACTIVE`, `OUT_OF_STOCK`, `ARCHIVED`) synchronized via Kafka.
- Customer 1–5 star product ratings and reviews (`/api/products/{id}/reviews`) with live average rating recalculation.

### 3. Authoritative Shopping Cart & Wishlist

- Wishlist management (`wishlists`, `wishlist_items`) with 1-click move-to-cart.
- Authoritative backend cart pricing (`CartController` + `CatalogClientService`): client-submitted prices are ignored and fetched from `product-service` via a Resilience4j-protected REST call.
- Real-time backend subtotal, promo code (`SAVE10` 10% discount and automatic 5% tier discount at `$150+`), and total computation (`/api/cart/summary`).
- Stock availability checks on item add and quantity update.

### 4. Order Management, Simulated Payments & 5-Stage Delivery Tracking

- Idempotent order placement (`idempotencyKey`) with normalized `order_items` and historical `items_json` preservation.
- Synchronous stock reservation against `inventory-service` protected by Resilience4j Circuit Breaker (`inventoryService`).
- Order cancellation (`POST /api/orders/{id}/cancel`) with automatic inventory release.
- Sandbox payment adapter (`CARD`, `UPI`, `NETBANKING`) with idempotency, transaction verification (`/api/payments/verify`), failure simulation (`payment.failed`), and admin refunds (`/api/payments/order/{orderId}/refund`).
- 5-stage shipment lifecycle (`PREPARING` → `DISPATCHED` → `IN_TRANSIT` → `OUT_FOR_DELIVERY` → `DELIVERED`) publishing `order.shipped` events.

### 5. Inventory Management, Apache Kafka & Enterprise Admin Console

- Optimistic-locked (`@Version`) inventory items with atomic `/reserve` and `/release` endpoints, low-stock threshold alerts (`<= 5`), and `inventory_history` audit trail.
- Event-driven Apache Kafka topics (`product.created`, `product.updated`, `order.placed`, `payment.successful`, `payment.failed`, `inventory.updated`, `order.shipped`) with `DefaultErrorHandler` retries and SHA-256 notification deduplication.
- 9-tab Admin Operations Console (`/admin`): Dashboard & Sales Analytics, Products, Categories, Inventory & Audit Trail, Orders & Deliveries, Payment Ledger & Refunds, Customers, Notifications, and Resilience4j Settings.

---

## System Architecture

Northstar Commerce follows a Database-per-Service microservices architecture routed through a single Spring Cloud API Gateway and registered with Netflix Eureka.

### Architecture Diagram

```mermaid
flowchart TB
    Client["React 19 + TypeScript Storefront (:3000)"]
    Gateway["Spring Cloud API Gateway (:8080 / :8090)<br/>JwtValidationFilter + CORS"]
    Eureka["Eureka Discovery Server (:8761)"]

    Auth["Auth & User Service (:8081)<br/>MySQL: ecommerce_auth"]
    Product["Product, Category, Wishlist & Review (:8082)<br/>MySQL: ecommerce_product"]
    Cart["Cart Service (:8083)<br/>Resilience4j -> Product<br/>MySQL: ecommerce_cart"]
    Order["Order Service (:8084)<br/>Resilience4j -> Inventory<br/>MySQL: ecommerce_order"]
    Payment["Payment Service (:8085)<br/>MySQL: ecommerce_payment"]
    Inventory["Inventory Service (:8086)<br/>MySQL: ecommerce_inventory"]
    Delivery["Delivery Service (:8087)<br/>MySQL: ecommerce_delivery"]
    Notification["Notification Service (:8088)<br/>MySQL: ecommerce_notification"]
    Kafka["Apache Kafka (:9092)"]

    Client --> Gateway
    Gateway --> Eureka
    Gateway --> Auth & Product & Cart & Order & Payment & Inventory & Delivery & Notification

    Cart -. "Resilience4j CircuitBreaker" .-> Product
    Order -. "Resilience4j CircuitBreaker" .-> Inventory

    Product & Order & Payment & Inventory & Delivery --> Kafka
    Kafka --> Order & Inventory & Product & Notification
```

### Architectural Components

| Component | Port | Responsibility |
| :--- | :---: | :--- |
| React Storefront (`Frontend/`) | `3000` | Responsive customer storefront & admin console |
| Spring Cloud API Gateway | `8080` (`8090` demo) | Centralized routing, JWT verification & CORS |
| Eureka Discovery Server | `8761` | Service registration and discovery |
| Auth & User Service | `8081` | Registration, login, JWT, RBAC, profile management |
| Product Service | `8082` | Catalog, categories, image gallery, wishlist, reviews |
| Cart Service | `8083` | Authoritative backend cart pricing & Resilience4j lookup |
| Order Service | `8084` | Idempotent orders, Resilience4j stock reserve, analytics |
| Payment Service | `8085` | Sandbox payment adapter, verification, failure & refund |
| Inventory Service | `8086` | Optimistic-locked stock, reserve/release, audit history |
| Delivery Service | `8087` | 5-stage shipment tracker & `order.shipped` events |
| Notification Service | `8088` | Persistent deduplicated Kafka notification feed |

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| Programming Languages | Java 21 (target 17), TypeScript 4.9, SQL |
| Backend Framework | Spring Boot 3.2.2, Spring Web, Spring Validation |
| Security | Spring Security 6, JJWT 0.11.5, BCrypt |
| Persistence | Spring Data JPA, Hibernate ORM, MySQL 8.0, H2 |
| Spring Cloud | Spring Cloud 2023.0.0, API Gateway, Netflix Eureka |
| Resilience | Resilience4j 2.2.0 (`resilience4j-spring-boot3`, Spring AOP) |
| Messaging | Apache Kafka (KRaft), Spring Kafka |
| API Documentation | Springdoc OpenAPI 2.5.0 (Swagger UI), Postman Collection |
| Frontend | React 19, TypeScript, Responsive CSS (Navy / Royal Blue / Teal) |
| Testing | JUnit 5, Mockito, MockMvc, Jest, React Testing Library |
| DevOps & Tooling | Maven 3.9+, npm, Docker Compose, GitHub Actions CI |

---

## Repository Structure

```text
Capstone_Project/
│
├── Frontend/                        # React 19 + TypeScript Storefront & Admin Console
├── Backend/                         # 10 Spring Boot & Spring Cloud Microservices
│   ├── discovery-server/
│   ├── api-gateway/
│   ├── auth-service/
│   ├── product-service/
│   ├── cart-service/
│   ├── order-service/
│   ├── payment-service/
│   ├── inventory-service/
│   ├── delivery-service/
│   ├── notification-service/
│   ├── Dockerfile
│   └── pom.xml
├── database/                        # MySQL 8 schema.sql, sample-data.sql & README
├── documentation/                   # 12 capstone audit, architecture, security & QA docs
├── infra/                           # MySQL initialization SQL
├── postman/                         # Postman API collection
├── scripts/                         # Windows startup, demo & stop scripts
├── docker-compose.yml               # Full MySQL 8 + Kafka + Microservices + Frontend stack
└── README.md
```

---

## Security & Engineering Practices

- BCrypt password hashing with relational `roles` and `user_roles` authorization.
- Stateless HS256 JWT authentication validated at both the API Gateway and every microservice.
- `@PreAuthorize("hasRole('ADMIN')")` protection on catalog, inventory, analytics, refund, and customer-status endpoints.
- Strict IDOR ownership verification (`JwtAuthFilter.isOwnerOrAdmin`) on customer endpoints.
- Authoritative backend cart pricing and promo calculation (never trusting client-submitted totals).
- Optimistic locking (`@Version`) and idempotency keys preventing overselling and duplicate orders/payments.
- Global `@RestControllerAdvice` exception handling returning structured JSON without leaking stack traces or secrets.

### Known Limitations & Runtime Boundaries

- **Simulated Payment Gateway**: Uses a clearly labeled sandbox adapter (`CARD`, `UPI`, `NETBANKING`) and never collects or stores real card numbers or CVVs.
- **Database & Kafka Modes**: Full production-like execution with MySQL 8 and Apache Kafka runs via `docker compose up --build`; local automated tests and instant `demo` mode use isolated H2 in-memory databases with Kafka listener auto-startup disabled when no broker is running.

---

## Testing & Verification

The project includes automated tests across all 10 backend microservices and the React frontend, verified after final edits.

<details>
<summary><strong>View automated test results</strong></summary>

### Backend (`mvn -f Backend/pom.xml test`)

| Component | Verification | Result |
| :--- | :--- | :--- |
| `discovery-server` | Eureka Server context startup | 1 passed |
| `api-gateway` | `401` on protected routes, public GET catalog, header enrichment | 3 passed |
| `auth-service` | Registration (`CUSTOMER`), login, profile, BCrypt password change, Admin RBAC, validation | 2 passed |
| `product-service` | Category filter, pagination (`/paged`), Admin RBAC, multi-image gallery, wishlist IDOR, reviews | 2 passed |
| `cart-service` | Authoritative pricing, `SAVE10` promo calculation, IDOR `403`, stock `409`, Resilience4j `503` | 1 passed |
| `order-service` | Idempotency, Kafka status sync, IDOR `403`, analytics, Resilience4j `CLOSED -> OPEN -> HALF_OPEN -> CLOSED` | 2 passed |
| `payment-service` | `SUCCESSFUL` & `FAILED` payments, Kafka events, Admin-only refund | 1 passed |
| `inventory-service` | Atomic `/reserve`, oversell `409`, `/release`, Kafka deduction, `inventory_history` | 1 passed |
| `delivery-service` | Tracking creation, IDOR `403`, 5-stage delivery progression | 1 passed |
| `notification-service` | Kafka event consumption, DB persistence, SHA-256 deduplication, mark-read, IDOR `403` | 1 passed |

### Frontend

| Component | Verification | Result |
| :--- | :--- | :--- |
| TypeScript (`tsc --noEmit`) | Strict type checking across `Frontend/src/**` | 0 errors |
| React Component Tests | Landing, login quick-fill, register validation, protected redirect, cart summary & RBAC | 4/4 passed |
| Production Build | `npm --prefix Frontend run build` | Compiled successfully |

</details>

---

## Local Setup & Execution

### Option 1: Docker Compose (MySQL 8 + Apache Kafka + Full Stack)
```powershell
docker compose up --build
```

### Option 2: Windows Local MySQL 8
```powershell
.\scripts\start-all.ps1 -DbPassword "your_mysql_password"
```

### Option 3: Instant Local Demo Mode (Embedded H2 Databases)
```powershell
.\scripts\start-all.ps1 -Demo -GatewayPort 8090
```

Stop local services:
```powershell
.\scripts\stop-all.ps1
```

**Seeded Non-Production Demo Accounts**:
- **Customer (`CUSTOMER`)**: `customer@goodgoods.local` / `Customer@1234`
- **Admin (`ADMIN`)**: `admin@goodgoods.local` / `Admin@1234`

---

## Project Documentation & Resources

| Resource | Description |
| :--- | :--- |
| [Project Audit Report](documentation/PROJECT_AUDIT_REPORT.md) | Phase 1 codebase audit and gap classification |
| [System Architecture](documentation/SYSTEM_ARCHITECTURE.md) | Microservices & event-driven topology |
| [Database Design](documentation/DATABASE_DESIGN.md) | MySQL 8 ER design and schema ownership |
| [Microservices Reference](documentation/MICROSERVICES.md) | Port map and service responsibilities |
| [API Documentation](documentation/API_DOCUMENTATION.md) | Complete REST API reference |
| [JWT Security & RBAC](documentation/JWT_SECURITY.md) | Authentication, authorization & IDOR protection |
| [Kafka Integration](documentation/KAFKA_INTEGRATION.md) | Standardized topics, retries & deduplication |
| [Resilience4j Circuit Breaker](documentation/CIRCUIT_BREAKER.md) | Circuit breaker config, fallbacks & verification |
| [Testing & QA Report](documentation/TESTING_REPORT.md) | Backend and frontend verification results |
| [Local Setup Guide](documentation/LOCAL_SETUP_GUIDE.md) | Step-by-step Docker & local run guide |
| [Viva Preparation Guide](documentation/VIVA_PREPARATION.md) | End-to-end demo script & viva Q&A |
| [Postman Collection](postman/ecommerce-platform.postman_collection.json) | Positive, negative, RBAC & IDOR requests |
| [Database SQL Scripts](database/README.md) | `schema.sql` & `sample-data.sql` |

---

## Project Information

| Attribute | Details |
| :--- | :--- |
| Project | Northstar Commerce — Online Shopping & E-Commerce Platform |
| Program | Wipro TalentNext Full-Stack Development (Phase 2 Capstone) |
| Roll Number | `2300032668` |
| Backend | Java 21, Spring Boot 3.2.2, Spring Cloud 2023.0.0 |
| Frontend | React 19, TypeScript |
| Architecture | Microservices, API Gateway, Eureka, Apache Kafka, Resilience4j |
| Repository | [WTN_Phase2_2300032668](https://github.com/Arjamanish/WTN_Phase2_2300032668) |

---

*Northstar Commerce — Delivering a secure, resilient, event-driven retail and operations platform.*
