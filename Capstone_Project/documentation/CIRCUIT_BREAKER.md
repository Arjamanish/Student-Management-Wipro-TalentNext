# Resilience4j Circuit Breaker Implementation

## 1. Protected Downstream Communication Paths
1. **`order-service` → `inventory-service`** (`inventoryService` circuit breaker in [InventoryClientService.java](backend/order-service/src/main/java/com/ecommerce/order/service/InventoryClientService.java)): Protects synchronous `/api/inventory/reserve` and `/api/inventory/release` calls during checkout and cancellation.
2. **`cart-service` → `product-service`** (`productService` circuit breaker in [CatalogClientService.java](backend/cart-service/src/main/java/com/ecommerce/cart/service/CatalogClientService.java)): Protects authoritative product price & stock verification when adding/updating cart items.

## 2. Configuration (`application.yml`)
```yaml
resilience4j:
  circuitbreaker:
    instances:
      inventoryService:
        registerHealthIndicator: true
        slidingWindowType: COUNT_BASED
        slidingWindowSize: 5
        minimumNumberOfCalls: 3
        failureRateThreshold: 50
        waitDurationInOpenState: 10s
        permittedNumberOfCallsInHalfOpenState: 2
        automaticTransitionFromOpenToHalfOpenEnabled: true
```

## 3. State Machine & Fallback Behavior
- **CLOSED**: Calls flow normally to `inventory-service` / `product-service`. Note that HTTP `4xx` business errors (like `409 Conflict` for insufficient stock) are rethrown as `ResponseStatusException` and do not misrepresent service health.
- **OPEN**: After `>= 3` calls with `>= 50%` transport/5xx failure rate within the sliding window of `5`, the circuit opens. Subsequent calls short-circuit immediately to `reserveFallback` / `productFallback`:
  - `OrderService` logs the fallback activation and places the order in `PENDING` state so checkout degrades gracefully instead of hanging.
  - `CartService` returns `503 Service Unavailable` with a clear retry message instead of trusting spoofed client prices.
- **HALF_OPEN**: After `10s`, `2` probe calls are permitted; if healthy, the circuit closes back to **CLOSED**.

## 4. Reproducible Verification Procedure
1. **Automated Test**: `OrderServiceApplicationTests.resilience4jCircuitBreakerOpensAndRecoversOnInventoryFailure()` invokes `inventoryClient.reserveStock(...)` while `inventory-service` is offline, asserts `fallbackUsed() == true`, asserts state transitions `CLOSED` → `OPEN` → `HALF_OPEN` → `CLOSED`.
2. **Live Inspection**: Call `GET http://localhost:8080/api/orders/circuit-breaker` (or view **Admin Console → Settings**) while toggling `inventory-service`.
