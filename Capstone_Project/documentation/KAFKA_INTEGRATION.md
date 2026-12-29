# Apache Kafka Integration

## 1. Event-Driven Topics & Producers/Consumers

| Topic | Event Type | Producer | Consumers |
| :--- | :--- | :--- | :--- |
| `product.created` | `ProductCreatedEvent` | `product-service` | `inventory-service`, `notification-service` |
| `product.updated` | `ProductUpdatedEvent` | `product-service` | `inventory-service`, `notification-service` |
| `order.placed` | `OrderPlacedEvent` | `order-service` | `inventory-service`, `product-service`, `notification-service` |
| `payment.successful` | `PaymentSuccessfulEvent` | `payment-service` | `order-service`, `notification-service` |
| `payment.failed` | `PaymentFailedEvent` | `payment-service` | `order-service` (releases stock), `notification-service` |
| `inventory.updated` | `InventoryUpdatedEvent` | `inventory-service` | `product-service`, `notification-service` |
| `order.shipped` | `OrderShippedEvent` | `delivery-service`, `order-service` | `order-service`, `notification-service` |

## 2. Event Flow Diagram

```mermaid
sequenceDiagram
    participant C as Customer UI
    participant O as Order Service
    participant P as Payment Service
    participant K as Apache Kafka
    participant I as Inventory Service
    participant N as Notification Service

    C->>O: POST /api/orders (idempotencyKey)
    O->>I: POST /api/inventory/reserve (Resilience4j)
    O->>K: Publish order.placed
    K->>N: Consume order.placed (persist notification)
    C->>P: POST /api/payments
    alt Payment Successful
        P->>K: Publish payment.successful
        K->>O: Consume -> status = CONFIRMED
        K->>N: Consume -> Payment confirmed alert
    else Payment Failed
        P->>K: Publish payment.failed
        K->>O: Consume -> status = FAILED + release stock
        K->>N: Consume -> Payment failed alert
    end
```

## 3. Reliability, Error Handling & Idempotency
- **Serialization**: JSON strings via `ObjectMapper` and `StringSerializer` / `StringDeserializer` (zero sensitive credentials in payloads).
- **Consumer Groups**: `inventory-service-orders`, `inventory-service-products`, `product-service-stock`, `order-service-sync`, `ecommerce-notifications`.
- **Retries**: `notification-service` configures Spring Kafka `DefaultErrorHandler` with `FixedBackOff(1000L, 2L)` in [KafkaConfig.java](backend/notification-service/src/main/java/com/ecommerce/notification/config/KafkaConfig.java).
- **Idempotency**: `NotificationListener` hashes `(topic + "|" + message)` with SHA-256 (`event_key` unique column) so redelivered messages are never duplicated in MySQL.

## 4. Running Kafka Locally
Kafka (KRaft single-node) is pre-configured in [docker-compose.yml](docker-compose.yml):
```powershell
docker compose up -d kafka
```
When running in `demo` profile without a broker, `spring.kafka.listener.auto-startup=false` keeps services fast and healthy while logging skipped publishes cleanly.
