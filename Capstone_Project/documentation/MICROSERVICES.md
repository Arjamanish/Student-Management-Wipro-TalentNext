# Microservices Reference

| # | Service | Port | Primary Responsibilities | Key Classes |
| :- | :--- | :--- | :--- | :--- |
| 1 | **Discovery Server** | `8761` | Netflix Eureka registry for dynamic service discovery | `DiscoveryServerApplication` |
| 2 | **API Gateway** | `8080` (`8090` demo) | Single entry point, CORS deduplication, JWT validation & header propagation | `JwtValidationFilter`, `application.yml` |
| 3 | **Auth & User Service** | `8081` | Registration, login, JWT issuance, BCrypt, RBAC (`ADMIN`/`CUSTOMER`), profile & password management, admin user control | `AuthController`, `UserController`, `UserService`, `JwtService` |
| 4 | **Product Service** | `8082` | Products, `ProductImage` gallery, Categories, Search/Filter/Sort/Pagination, Wishlist, Ratings & Reviews | `ProductController`, `CategoryController`, `WishlistController`, `ReviewController`, `ProductOrderListener` |
| 5 | **Cart Service** | `8083` | Authoritative cart items, Resilience4j product lookup, stock checks, promo codes (`SAVE10`), subtotal/discount/total | `CartController`, `CatalogClientService` |
| 6 | **Order Service** | `8084` | Idempotent order creation, Resilience4j stock reservation, cancellation + stock release, sales analytics, Kafka state sync | `OrderController`, `InventoryClientService`, `OrderEventListener` |
| 7 | **Payment Service** | `8085` | Sandbox payment adapter (`CARD`/`UPI`/`NETBANKING`), verification, simulated failure, idempotency, admin refunds | `PaymentController`, `PaymentTransaction` |
| 8 | **Inventory Service** | `8086` | Optimistic-locked stock (`@Version`), atomic `/reserve` & `/release`, `inventory_history`, low-stock alerts | `InventoryController`, `InventoryEventListener` |
| 9 | **Delivery Service** | `8087` | 5-stage tracking (`PREPARING` → `DISPATCHED` → `IN_TRANSIT` → `OUT_FOR_DELIVERY` → `DELIVERED`), `order.shipped` events | `DeliveryController`, `DeliveryRecord` |
| 10 | **Notification Service** | `8088` | Multi-topic Kafka consumer with `DefaultErrorHandler` retries, SHA-256 deduplication, MySQL/H2 persistence, read/unread API | `NotificationListener`, `NotificationController`, `KafkaConfig` |

> **Note on UserService**: Customer profile and user management (`UserService`, `UserController` `/api/users/**`) live inside `auth-service` to preserve clean single-database ownership over `users` and `roles`, avoiding duplicate user tables across services.
