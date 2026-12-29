# Capstone Viva & Demonstration Preparation Guide

## 1. 15-Point End-to-End Customer Demo Script
1. Open `http://localhost:3000` (Northstar Commerce Home).
2. Click **Create Customer Account** (or **Sign In** with `Customer` quick-fill).
3. Browse **Catalog** (`GET /api/products/paged`) and filter by Category (`Electronics`), Price range, Keyword search, and Sort (`Top Rated` / `Price: Low to High`).
4. Click **Details** on a product to open the multi-image gallery modal and submit a 5-star review (`POST /api/products/{id}/reviews`).
5. Click **♡ Save** to add to **Wishlist**, visit `/wishlist`, and click **Move to Cart**.
6. Add **3 products** to **Cart**, adjust quantities (`PUT /api/cart/{id}`), and apply promo code `SAVE10` (`GET /api/cart/summary` computes subtotal, 10% discount, and total on the backend).
7. Enter shipping address, choose `CARD` / `UPI` / `NETBANKING`, and click **Pay & Place Order** (`OrderController` -> Resilience4j `InventoryClientService` -> `OrderPlacedEvent` Kafka -> `PaymentController` -> `PaymentSuccessfulEvent` -> `DeliveryController`).
8. Navigate to **Orders**, verify order confirmation & payment transaction ID, and click **Advance Delivery Stage** through `PREPARING` → `DISPATCHED` → `IN_TRANSIT` → `OUT_FOR_DELIVERY` → `DELIVERED`.
9. Open **Notifications** to view persisted Kafka alerts and mark one as read.
10. Open **Profile** to update phone/address or change password, then **Sign Out**.

## 2. Admin Console Demo Script
1. Sign in with `Admin` quick-fill (`admin@goodgoods.local`).
2. Inspect **Dashboard & Analytics** (live revenue, order count, status breakdown).
3. Add/Edit/Archive a product in **Products** and verify automatic inventory sync.
4. Inspect **Inventory** stock levels and **Inventory Audit Trail**.
5. Update order status in **Orders**, issue a refund in **Payments**, toggle a customer account in **Customers**, and inspect `inventoryService` circuit breaker state in **Settings**.

## 3. Common Viva Questions & Answers
- **Why Database-per-Service?** Ensures loose coupling and independent scaling across `auth`, `product`, `cart`, `order`, `payment`, `inventory`, `delivery`, and `notification` schemas. Cross-service state stays consistent via Resilience4j REST calls and Kafka events.
- **How do you prevent price tampering and IDOR?** `CartController` ignores client-supplied prices and fetches authoritative prices from `product-service`. All customer endpoints call `JwtAuthFilter.isOwnerOrAdmin()` to verify the JWT `userId` claim matches the requested resource.
- **How do you handle duplicate orders/payments or overselling?** `OrderRecord` and `PaymentTransaction` enforce unique `idempotencyKey` constraints. `InventoryItem` uses JPA `@Version` optimistic locking and transactional `/reserve` checks that return `409 Conflict` when stock is insufficient.
- **What happens if InventoryService goes down?** Resilience4j `@CircuitBreaker(name = "inventoryService")` catches transport failures, opens after 50% failures in a 5-call window, and routes to `reserveFallback` so checkout degrades cleanly without crashing.
