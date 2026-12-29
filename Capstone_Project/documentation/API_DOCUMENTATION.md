# API Documentation

All endpoints are exposed through the Spring Cloud API Gateway (`http://localhost:8080`, or `http://localhost:8090` in demo mode) and documented per microservice via Swagger UI (`http://localhost:8081/swagger-ui.html` through `8088`). A ready-to-import Postman collection is provided at [ecommerce-platform.postman_collection.json](postman/ecommerce-platform.postman_collection.json).

## 1. Authentication & Users (`/api/auth/**`, `/api/users/**`)
- `POST /api/auth/register` — Register a `CUSTOMER` account (`201 Created`). Validates name, email format, password >= 8 chars.
- `POST /api/auth/login` — Authenticate credentials and receive `{ user, token }` (`200 OK` / `401 Unauthorized`).
- `GET /api/auth/me` — Return authenticated user profile.
- `GET /api/users/me` / `PUT /api/users/me` — Retrieve/update name, phone, and address.
- `PUT /api/users/me/password` — Verify current password and hash new password with BCrypt.
- `GET /api/users` (`ADMIN`) — List all users.
- `PUT /api/users/{id}/status` (`ADMIN`) — Activate or deactivate a customer account.

## 2. Products, Categories, Wishlist & Reviews (`:8082`)
- `GET /api/products` — Filter by `q`, `category`, `minPrice`, `maxPrice`, `sort`.
- `GET /api/products/paged?page=0&size=6` — Paginated product response `{ items, page, size, totalElements, totalPages }`.
- `GET /api/products/{id}` — Product details and image gallery.
- `POST /api/products` / `PUT /api/products/{id}` / `DELETE /api/products/{id}` (`ADMIN`) — Catalog management + Kafka `product.created`/`product.updated`.
- `GET /api/categories`, `POST /api/categories` (`ADMIN`), `DELETE /api/categories/{id}` (`ADMIN`).
- `GET /api/wishlist?userId=`, `POST /api/wishlist`, `DELETE /api/wishlist/{id}?userId=`, `DELETE /api/wishlist/product/{productId}?userId=` (owner/admin only).
- `GET /api/products/{productId}/reviews`, `POST /api/products/{productId}/reviews` (updates `averageRating` and `reviewCount`).

## 3. Cart (`:8083`)
- `GET /api/cart?userId=` — List items (owner/admin only).
- `GET /api/cart/summary?userId=&promoCode=` — Authoritative backend `{ items, subtotal, discount, promoCode, total, itemCount }`.
- `POST /api/cart` — Fetches authoritative price & stock from `product-service` via Resilience4j circuit breaker.
- `PUT /api/cart/{id}?userId=` / `DELETE /api/cart/{id}?userId=` / `DELETE /api/cart?userId=`.

## 4. Orders (`:8084`)
- `POST /api/orders` — Idempotent order creation (`idempotencyKey`), reserves stock via `inventory-service` + Resilience4j, publishes `order.placed`.
- `GET /api/orders?userId=` / `GET /api/orders/{id}` — Owner/admin only.
- `POST /api/orders/{id}/cancel` — Cancels eligible orders and releases reserved inventory.
- `GET /api/orders/all` (`ADMIN`), `GET /api/orders/analytics` (`ADMIN`), `PUT /api/orders/{id}/status` (`ADMIN`).
- `GET /api/orders/circuit-breaker` — Reports live `inventoryService` Resilience4j state (`CLOSED`, `OPEN`, `HALF_OPEN`).

## 5. Payments (`:8085`)
- `POST /api/payments` — Idempotent payment initiation (`CARD`, `UPI`, `NETBANKING`), supports `simulateFailure` (`payment.successful` or `payment.failed`).
- `POST /api/payments/verify` — Verify by `transactionId`.
- `POST /api/payments/order/{orderId}/refund` (`ADMIN`) — Mark `REFUNDED`.
- `GET /api/payments?userId=`, `GET /api/payments/order/{orderId}`, `GET /api/payments/all` (`ADMIN`).

## 6. Inventory (`:8086`)
- `GET /api/inventory`, `GET /api/inventory/{productId}`.
- `POST /api/inventory` (`ADMIN`), `PUT /api/inventory/{productId}` (`ADMIN`).
- `POST /api/inventory/reserve`, `POST /api/inventory/release` — Transactional stock mutations with `inventory_history` audit records.
- `GET /api/inventory/history` (`ADMIN`), `GET /api/inventory/{productId}/history` (`ADMIN`).

## 7. Deliveries & Notifications (`:8087`, `:8088`)
- `POST /api/deliveries`, `GET /api/deliveries?userId=`, `GET /api/deliveries/order/{orderId}`, `POST /api/deliveries/order/{orderId}/advance`, `GET /api/deliveries/all` (`ADMIN`), `PUT /api/deliveries/order/{orderId}/status` (`ADMIN`).
- `GET /api/notifications/recent?userId=`, `PUT /api/notifications/{id}/read`.
