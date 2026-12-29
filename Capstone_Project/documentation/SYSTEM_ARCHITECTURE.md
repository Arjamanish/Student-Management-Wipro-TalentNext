# System Architecture

## 1. High-Level Architecture Diagram

```mermaid
flowchart TB
    Client["React 19 + TypeScript Storefront (:3000)"]
    Gateway["Spring Cloud API Gateway (:8080 / :8090)<br/>JwtValidationFilter + CORS"]
    Eureka["Netflix Eureka Discovery Server (:8761)"]

    Auth["Auth & User Service (:8081)<br/>MySQL: ecommerce_auth"]
    Product["Product, Category, Wishlist & Review Service (:8082)<br/>MySQL: ecommerce_product"]
    Cart["Cart Service (:8083)<br/>Resilience4j -> Product<br/>MySQL: ecommerce_cart"]
    Order["Order Service (:8084)<br/>Resilience4j -> Inventory<br/>MySQL: ecommerce_order"]
    Payment["Payment Service (:8085)<br/>MySQL: ecommerce_payment"]
    Inventory["Inventory Service (:8086)<br/>MySQL: ecommerce_inventory"]
    Delivery["Delivery Service (:8087)<br/>MySQL: ecommerce_delivery"]
    Notification["Notification Service (:8088)<br/>MySQL: ecommerce_notification"]
    Kafka["Apache Kafka Broker (:9092)"]

    Client --> Gateway
    Gateway --> Eureka
    Gateway --> Auth
    Gateway --> Product
    Gateway --> Cart
    Gateway --> Order
    Gateway --> Payment
    Gateway --> Inventory
    Gateway --> Delivery
    Gateway --> Notification

    Cart -. "Resilience4j CircuitBreaker" .-> Product
    Order -. "Resilience4j CircuitBreaker" .-> Inventory

    Product --> Kafka
    Order --> Kafka
    Payment --> Kafka
    Inventory --> Kafka
    Delivery --> Kafka
    Kafka --> Order
    Kafka --> Inventory
    Kafka --> Product
    Kafka --> Notification
```

## 2. Architectural Principles Applied
1. **Single Entry Point**: All client HTTP traffic passes through Spring Cloud Gateway (`JwtValidationFilter`), which validates JWTs, enriches `X-User-Email`, `X-User-Role`, and `X-User-Id` headers, and deduplicates CORS headers.
2. **Database-per-Service**: Each microservice owns its schema (`ecommerce_auth`, `ecommerce_product`, `ecommerce_cart`, `ecommerce_order`, `ecommerce_payment`, `ecommerce_inventory`, `ecommerce_delivery`, `ecommerce_notification`).
3. **Defense-in-Depth Security**: Both the API Gateway and every downstream microservice verify JWT signatures and enforce method/resource ownership checks (`@PreAuthorize("hasRole('ADMIN')")` + `JwtAuthFilter.isOwnerOrAdmin`).
4. **Synchronous + Asynchronous Hybrid**:
   - Synchronous REST + **Resilience4j Circuit Breaker** for latency-sensitive authoritative pricing (`Cart -> Product`) and stock reservation (`Order -> Inventory`).
   - Asynchronous **Apache Kafka** domain events for inventory reconciliation, order status progression, and persistent customer/admin notifications.
