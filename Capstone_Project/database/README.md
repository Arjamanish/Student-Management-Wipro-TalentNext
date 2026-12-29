# Database Setup & Data Ownership

Each microservice owns its own dedicated MySQL 8 database schema (Database-per-Service pattern). Cross-service data synchronization happens exclusively via REST APIs (protected by Resilience4j circuit breakers) and Apache Kafka domain events—never via cross-database SQL joins.

## Schemas

| Service | Database | Tables |
| :--- | :--- | :--- |
| `auth-service` (`:8081`) | `ecommerce_auth` | `roles`, `users`, `user_roles` |
| `product-service` (`:8082`) | `ecommerce_product` | `categories`, `products`, `product_images`, `wishlists`, `wishlist_items`, `product_reviews` |
| `cart-service` (`:8083`) | `ecommerce_cart` | `carts`, `cart_items` |
| `order-service` (`:8084`) | `ecommerce_order` | `orders`, `order_items` |
| `payment-service` (`:8085`) | `ecommerce_payment` | `payments` |
| `inventory-service` (`:8086`) | `ecommerce_inventory` | `inventory_items`, `inventory_history` |
| `delivery-service` (`:8087`) | `ecommerce_delivery` | `deliveries` |
| `notification-service` (`:8088`) | `ecommerce_notification` | `notifications` |

## Usage

```sql
SOURCE database/schema.sql;
SOURCE database/sample-data.sql;
```

> **Note**: In `demo` profile, Spring Boot automatically creates tables and seeds sample data in isolated H2 in-memory databases without needing MySQL setup. Never commit real database passwords; supply `DB_PASSWORD` via environment variables.
