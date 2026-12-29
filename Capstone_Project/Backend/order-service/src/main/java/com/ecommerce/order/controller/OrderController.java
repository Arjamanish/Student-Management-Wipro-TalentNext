package com.ecommerce.order.controller;

import com.ecommerce.order.config.JwtAuthFilter;
import com.ecommerce.order.entity.OrderItem;
import com.ecommerce.order.entity.OrderRecord;
import com.ecommerce.order.repository.OrderRepository;
import com.ecommerce.order.service.InventoryClientService;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "http://localhost:3000")
@Tag(name = "Orders", description = "Order lifecycle, stock reservation, cancellation, and sales analytics APIs")
public class OrderController {

    private static final Logger log = LoggerFactory.getLogger(OrderController.class);
    private static final List<String> ALLOWED_STATUSES = List.of(
            "PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "FAILED");

    private final OrderRepository orders;
    private final InventoryClientService inventoryClient;
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;

    public OrderController(OrderRepository orders,
                           InventoryClientService inventoryClient,
                           KafkaTemplate<String, String> kafkaTemplate,
                           ObjectMapper objectMapper) {
        this.orders = orders;
        this.inventoryClient = inventoryClient;
        this.kafkaTemplate = kafkaTemplate;
        this.objectMapper = objectMapper;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    @Operation(summary = "Place a new order with idempotency and Resilience4j inventory reservation")
    public OrderRecord create(@Valid @RequestBody CreateOrderRequest request,
                              @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader,
                              Authentication auth) {
        String userId = verifyOwnership(request.userId(), auth);

        if (request.idempotencyKey() != null && !request.idempotencyKey().isBlank()) {
            var existing = orders.findByIdempotencyKey(request.idempotencyKey().trim());
            if (existing.isPresent()) {
                return existing.get();
            }
        }

        double subtotal = round2(request.items().stream()
                .mapToDouble(i -> i.price() * i.quantity())
                .sum());
        double discount = 0.0;
        if ("SAVE10".equalsIgnoreCase(request.promoCode())) {
            discount = round2(subtotal * 0.10);
        } else if (subtotal >= 150.0) {
            discount = round2(subtotal * 0.05);
        }
        double total = round2(Math.max(0.01, subtotal - discount));

        List<InventoryClientService.ReservationLine> reservationLines = request.items().stream()
                .map(i -> new InventoryClientService.ReservationLine(i.productId(), i.quantity()))
                .toList();
        InventoryClientService.ReservationResult reservation =
                inventoryClient.reserveStock(reservationLines, authHeader);

        final String itemsJson;
        try {
            itemsJson = objectMapper.writeValueAsString(request.items());
        } catch (JsonProcessingException exception) {
            throw new IllegalArgumentException("Unable to serialize order items", exception);
        }

        String initialStatus = reservation.reserved() ? "PENDING" : "PENDING";
        OrderRecord order = new OrderRecord(
                userId, request.idempotencyKey(), subtotal, discount, total,
                itemsJson, request.shippingAddress(), initialStatus);
        for (OrderLine line : request.items()) {
            order.getItems().add(new OrderItem(
                    order, line.productId(), line.productName().trim(), line.quantity(), line.price()));
        }

        OrderRecord saved = orders.save(order);
        publishEvent("order.placed", Map.of(
                "type", "order.placed",
                "eventType", "OrderPlacedEvent",
                "orderId", saved.getId(),
                "userId", saved.getUserId(),
                "total", saved.getTotal(),
                "alreadyReserved", reservation.reserved(),
                "items", request.items()));
        return saved;
    }

    @GetMapping
    @Operation(summary = "Get order history for a customer")
    public List<OrderRecord> list(@RequestParam String userId, Authentication auth) {
        return orders.findByUserIdOrderByCreatedAtDesc(verifyOwnership(userId, auth));
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List all platform orders (Admin only)")
    public List<OrderRecord> listAll() {
        return orders.findAllByOrderByCreatedAtDesc();
    }

    @GetMapping("/analytics")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Compute real-time sales and order analytics (Admin only)")
    public Map<String, Object> analytics() {
        List<OrderRecord> all = orders.findAll();
        double totalRevenue = round2(all.stream()
                .filter(o -> !"CANCELLED".equals(o.getStatus()) && !"FAILED".equals(o.getStatus()))
                .mapToDouble(OrderRecord::getTotal)
                .sum());
        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (String st : ALLOWED_STATUSES) {
            byStatus.put(st, all.stream().filter(o -> st.equals(o.getStatus())).count());
        }
        double avgOrder = all.isEmpty() ? 0.0 : round2(totalRevenue / Math.max(1,
                all.stream().filter(o -> !"CANCELLED".equals(o.getStatus()) && !"FAILED".equals(o.getStatus())).count()));

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalOrders", all.size());
        result.put("totalRevenue", totalRevenue);
        result.put("averageOrderValue", avgOrder);
        result.put("statusBreakdown", byStatus);
        return result;
    }

    @GetMapping("/circuit-breaker")
    @Operation(summary = "Inspect Resilience4j inventoryService circuit breaker state")
    public Map<String, String> circuitBreakerState() {
        return Map.of("circuitBreaker", "inventoryService", "state", inventoryClient.getCircuitState());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get order details by order ID")
    public OrderRecord get(@PathVariable Long id, Authentication auth) {
        OrderRecord order = orders.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
        if (!JwtAuthFilter.isOwnerOrAdmin(auth, order.getUserId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cannot access another customer's order");
        }
        return order;
    }

    @PostMapping("/{id}/cancel")
    @Transactional
    @Operation(summary = "Cancel an order and release reserved inventory")
    public OrderRecord cancel(@PathVariable Long id,
                              @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader,
                              Authentication auth) {
        OrderRecord order = orders.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
        if (!JwtAuthFilter.isOwnerOrAdmin(auth, order.getUserId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cannot cancel another customer's order");
        }
        if (List.of("SHIPPED", "DELIVERED", "CANCELLED").contains(order.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Order cannot be cancelled in status " + order.getStatus());
        }
        order.setStatus("CANCELLED");
        OrderRecord saved = orders.save(order);
        if (!saved.getItems().isEmpty()) {
            List<InventoryClientService.ReservationLine> lines = saved.getItems().stream()
                    .map(i -> new InventoryClientService.ReservationLine(i.getProductId(), i.getQuantity()))
                    .toList();
            inventoryClient.releaseStock(lines, authHeader);
        }
        publishEvent("order.placed", Map.of(
                "type", "order.cancelled",
                "eventType", "OrderCancelledEvent",
                "orderId", saved.getId(),
                "userId", saved.getUserId(),
                "status", saved.getStatus()));
        return saved;
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update order status (Admin only)")
    public OrderRecord updateStatus(@PathVariable Long id, @Valid @RequestBody StatusRequest request) {
        String normalized = request.status().trim().toUpperCase();
        if (!ALLOWED_STATUSES.contains(normalized)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported order status: " + normalized);
        }
        OrderRecord order = orders.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
        order.setStatus(normalized);
        OrderRecord updated = orders.save(order);

        if ("SHIPPED".equals(normalized)) {
            publishEvent("order.shipped", Map.of(
                    "type", "order.shipped",
                    "eventType", "OrderShippedEvent",
                    "orderId", updated.getId(),
                    "userId", updated.getUserId(),
                    "status", "SHIPPED"));
        } else {
            publishEvent("order.placed", Map.of(
                    "type", "order.status_updated",
                    "eventType", "OrderStatusUpdatedEvent",
                    "orderId", updated.getId(),
                    "userId", updated.getUserId(),
                    "status", updated.getStatus()));
        }
        return updated;
    }

    private String verifyOwnership(String userId, Authentication auth) {
        if (userId == null || userId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "userId is required");
        }
        String trimmed = userId.trim();
        if (!JwtAuthFilter.isOwnerOrAdmin(auth, trimmed)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cannot access another customer's orders");
        }
        return trimmed;
    }

    private void publishEvent(String topic, Map<String, Object> event) {
        try {
            kafkaTemplate.send(topic, objectMapper.writeValueAsString(event));
        } catch (JsonProcessingException ex) {
            throw new IllegalStateException("Unable to serialize order event", ex);
        } catch (RuntimeException ex) {
            log.warn("Kafka publish skipped for {}: {}", topic, ex.getMessage());
        }
    }

    private static double round2(double value) {
        return Math.round(value * 100.0) / 100.0;
    }

    public record CreateOrderRequest(
            @NotBlank(message = "userId is required") String userId,
            double total,
            @NotEmpty(message = "Order must contain at least one item") List<OrderLine> items,
            String shippingAddress,
            String promoCode,
            String idempotencyKey) {}

    public record OrderLine(Long productId, String productName, @Min(1) int quantity, @Min(0) double price) {}

    public record StatusRequest(@NotBlank(message = "Status is required") String status) {}
}
