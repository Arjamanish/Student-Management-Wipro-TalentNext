# Project Overview — Online Shopping & E-Commerce Platform

## 1. Problem Statement
Design and implement a full-stack, microservices-based Online Shopping and E-Commerce Platform (**Northstar Commerce**) enabling customers to register, authenticate securely, browse and filter products, manage wishlists and shopping carts, place idempotent orders, complete simulated payments, track multi-stage deliveries, submit product reviews, and receive asynchronous Kafka notifications—paired with a role-based Enterprise Operations Console for administrators.

## 2. Core Functional Modules
1. **Customer Registration & Authentication**: BCrypt password hashing, `CUSTOMER` and `ADMIN` roles (`roles`/`user_roles`), JWT issuance and verification, profile editing, and password updates.
2. **Product & Category Management**: Relational categories and multi-image product galleries (`products`, `product_images`), stock status (`ACTIVE`, `OUT_OF_STOCK`, `ARCHIVED`), and admin CRUD.
3. **Search, Filtering, Sorting & Pagination**: Server-side keyword search (`q`), category filtering, min/max price bounds, sort (`price_asc`, `price_desc`, `rating`, `name`), and `/api/products/paged`.
4. **Shopping Cart Management**: Authoritative backend pricing via Resilience4j-protected calls to `product-service`, backend subtotal/promo (`SAVE10` 10% or $150+ auto 5% discount)/total computation, and stock bounds enforcement.
5. **Wishlist Management**: Dedicated saved items (`wishlists`, `wishlist_items`) and 1-click move-to-cart.
6. **Order Placement & Cancellation**: Idempotency-key deduplication, normalized `order_items`, synchronous `inventory-service` reservation via Resilience4j, and order cancellation with stock release.
7. **Simulated Payment Processing**: Sandbox adapter (`CARD`, `UPI`, `NETBANKING`) with idempotency, transaction verification (`/verify`), failure simulation (`payment.failed`), and admin refund workflow (`/refund`).
8. **Inventory Management**: `@Version` optimistic locking, atomic `/reserve` & `/release`, `inventory_history` audit trail, low-stock threshold alerts (`<= 5`), and Kafka catalog sync.
9. **5-Stage Delivery Tracking & Reviews**: `PREPARING` → `DISPATCHED` → `IN_TRANSIT` → `OUT_FOR_DELIVERY` → `DELIVERED` tracking (`order.shipped`), plus 1–5 star product ratings and reviews.
10. **Enterprise Admin Operations**: Live sales analytics, catalog/category CRUD, warehouse stock & history, order & delivery progression, payment ledger & refunds, customer activation/deactivation, Kafka alerts, and Resilience4j circuit breaker inspection.

## 3. Technology Stack
- **Frontend**: React 19, TypeScript, modern CSS (Deep Navy / Royal Blue / Teal / Soft White), Jest + React Testing Library.
- **Backend**: Java 21 (compiled target 17), Spring Boot 3.2.2, Spring Cloud 2023.0.0 (Gateway, Netflix Eureka), Spring Security + JJWT 0.11.5, Spring Data JPA + Hibernate, Spring Validation, Resilience4j 2.2.0, springdoc-openapi 2.5.0.
- **Database**: MySQL 8.0 (Database-per-Service) + H2 in-memory `demo`/test profile.
- **Messaging**: Apache Kafka (KRaft).
- **Testing & Ops**: JUnit 5, Mockito, MockMvc, Docker Compose, GitHub Actions CI, Postman Collection.
