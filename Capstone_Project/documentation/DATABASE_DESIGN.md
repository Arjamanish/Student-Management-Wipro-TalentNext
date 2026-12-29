# Database Design — MySQL 8 & Hibernate ORM

## 1. Data Ownership Strategy
Each Spring Boot microservice manages its own relational database schema in MySQL 8 (and isolated H2 in-memory databases under `--spring.profiles.active=demo` or test contexts). Scripts are located in:
- [schema.sql](database/schema.sql)
- [sample-data.sql](database/sample-data.sql)
- [database/README.md](database/README.md)

## 2. Entity-Relationship Overview

```mermaid
erDiagram
    USERS ||--o{ USER_ROLES : has
    ROLES ||--o{ USER_ROLES : grants
    PRODUCTS ||--o{ PRODUCT_IMAGES : has
    WISHLISTS ||--o{ WISHLIST_ITEMS : contains
    CARTS ||--o{ CART_ITEMS : contains
    ORDERS ||--o{ ORDER_ITEMS : contains
    INVENTORY_ITEMS ||--o{ INVENTORY_HISTORY : logs
```

## 3. Schema Reference

### `ecommerce_auth` (`auth-service`)
- `roles`: `id` (PK), `name` (`UNIQUE`, `ADMIN` / `CUSTOMER`).
- `users`: `id` (PK), `username` (`UNIQUE`), `email` (`UNIQUE`), `password` (BCrypt hash), `role`, `phone`, `address`, `is_active`, `created_at`, `updated_at`.
- `user_roles`: Composite PK (`user_id`, `role_id`) with foreign keys to `users` and `roles`.

### `ecommerce_product` (`product-service`)
- `categories`: `id` (PK), `name` (`UNIQUE`), `description`, `is_active`, `created_at`, `updated_at`.
- `products`: `id` (PK), `name`, `description`, `category`, `price`, `stock`, `image_url`, `status` (`ACTIVE`/`OUT_OF_STOCK`/`ARCHIVED`), `average_rating`, `review_count`, `is_active`, `created_at`, `updated_at`.
- `product_images`: `id` (PK), `product_id` (FK -> `products.id`), `image_url`, `display_order`, `is_primary`.
- `wishlists` & `wishlist_items`: Parent-child relationship with unique (`user_id`, `product_id`) constraint.
- `product_reviews`: `id` (PK), `product_id`, `user_id`, `reviewer_name`, `rating` (1–5), `comment`, `created_at`.

### `ecommerce_cart` (`cart-service`)
- `carts`: `id` (PK), `user_id` (`UNIQUE`), `promo_code`, `updated_at`.
- `cart_items`: `id` (PK), `cart_id` (FK -> `carts.id`), `user_id`, `product_id`, `product_name`, `price` (authoritative backend price), `quantity`, unique (`user_id`, `product_id`).

### `ecommerce_order` (`order-service`)
- `orders`: `id` (PK), `user_id`, `idempotency_key` (`UNIQUE`), `status`, `subtotal`, `discount`, `total`, `shipping_address`, `items_json` (historical snapshot), `created_at`, `updated_at`.
- `order_items`: `id` (PK), `order_id` (FK -> `orders.id`), `product_id`, `product_name`, `quantity`, `unit_price`, `line_total`.

### `ecommerce_payment` (`payment-service`)
- `payments`: `id` (PK), `order_id` (`UNIQUE`), `user_id`, `idempotency_key` (`UNIQUE`), `amount`, `payment_method`, `status` (`SUCCESSFUL`/`FAILED`/`REFUNDED`), `failure_reason`, `transaction_id` (`UNIQUE`), `created_at`, `updated_at`.

### `ecommerce_inventory` (`inventory-service`)
- `inventory_items`: `id` (PK), `version` (`@Version` optimistic locking), `product_id` (`UNIQUE`), `product_name`, `quantity`, `reserved_quantity`, `low_stock_threshold`, `updated_at`.
- `inventory_history`: `id` (PK), `product_id`, `change_type` (`RESERVE`/`RELEASE`/`RESTOCK`/`ADMIN_ADJUST`/`ORDER_DEDUCTION`/`CATALOG_SYNC`), `delta_quantity`, `resulting_quantity`, `reason`, `created_at`.

### `ecommerce_delivery` (`delivery-service`)
- `deliveries`: `id` (PK), `order_id` (`UNIQUE`), `user_id`, `status` (5 stages), `shipping_address`, `tracking_number` (`UNIQUE`), `created_at`, `updated_at`.

### `ecommerce_notification` (`notification-service`)
- `notifications`: `id` (PK), `event_key` (`UNIQUE` SHA-256 deduplication key), `topic`, `event_type`, `user_id`, `message`, `read_flag`, `received_at`.
