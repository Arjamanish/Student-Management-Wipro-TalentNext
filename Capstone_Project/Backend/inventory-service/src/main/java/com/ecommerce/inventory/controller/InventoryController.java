package com.ecommerce.inventory.controller;

import com.ecommerce.inventory.entity.InventoryHistory;
import com.ecommerce.inventory.entity.InventoryItem;
import com.ecommerce.inventory.repository.InventoryHistoryRepository;
import com.ecommerce.inventory.repository.InventoryRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/inventory")
@CrossOrigin(origins = "http://localhost:3000")
@Tag(name = "Inventory", description = "Stock management, optimistic reservation, and audit history APIs")
public class InventoryController {

    private static final Logger log = LoggerFactory.getLogger(InventoryController.class);

    private final InventoryRepository inventory;
    private final InventoryHistoryRepository history;
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;

    public InventoryController(InventoryRepository inventory,
                               InventoryHistoryRepository history,
                               KafkaTemplate<String, String> kafkaTemplate,
                               ObjectMapper objectMapper) {
        this.inventory = inventory;
        this.history = history;
        this.kafkaTemplate = kafkaTemplate;
        this.objectMapper = objectMapper;
    }

    @GetMapping
    @Operation(summary = "List all warehouse inventory items")
    public List<InventoryItem> list() {
        return inventory.findAll();
    }

    @GetMapping("/{productId}")
    @Operation(summary = "Get inventory record by product ID")
    public InventoryItem get(@PathVariable Long productId) {
        return inventory.findByProductId(productId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Inventory item not found"));
    }

    @GetMapping("/{productId}/history")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get stock audit history for a product (Admin only)")
    public List<InventoryHistory> historyForProduct(@PathVariable Long productId) {
        return history.findByProductIdOrderByCreatedAtDesc(productId);
    }

    @GetMapping("/history")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get recent stock audit history across all products (Admin only)")
    public List<InventoryHistory> recentHistory() {
        return history.findTop50ByOrderByCreatedAtDesc();
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    @Operation(summary = "Create or update inventory item (Admin only)")
    public InventoryItem upsert(@Valid @RequestBody UpsertInventoryRequest request) {
        InventoryItem item = inventory.findByProductId(request.productId())
                .orElseGet(() -> new InventoryItem(request.productId(), request.productName().trim(), request.quantity()));
        int delta = request.quantity() - item.getQuantity();
        item.setProductName(request.productName().trim());
        item.setQuantity(request.quantity());
        InventoryItem saved = inventory.save(item);
        history.save(new InventoryHistory(saved.getProductId(), "RESTOCK", delta, saved.getQuantity(), "Admin upsert"));
        publishInventoryUpdated(saved);
        return saved;
    }

    @PutMapping("/{productId}")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    @Operation(summary = "Set available stock quantity for a product (Admin only)")
    public InventoryItem setQuantity(@PathVariable Long productId, @Valid @RequestBody StockRequest request) {
        InventoryItem item = inventory.findByProductId(productId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Inventory item not found"));
        int delta = request.quantity() - item.getQuantity();
        item.setQuantity(request.quantity());
        InventoryItem saved = inventory.save(item);
        history.save(new InventoryHistory(productId, "ADMIN_ADJUST", delta, saved.getQuantity(), "Manual stock update"));
        publishInventoryUpdated(saved);
        return saved;
    }

    @PostMapping("/reserve")
    @Transactional
    @Operation(summary = "Atomically check and reserve stock for order lines")
    public ReservationResponse reserve(@Valid @RequestBody ReservationRequest request) {
        for (ReservationLine line : request.items()) {
            InventoryItem item = inventory.findByProductId(line.productId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                            "Inventory item not found for product " + line.productId()));
            if (item.getQuantity() < line.quantity()) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Insufficient stock for " + item.getProductName() + " (available: " + item.getQuantity() + ")");
            }
            item.setQuantity(item.getQuantity() - line.quantity());
            item.setReservedQuantity(item.getReservedQuantity() + line.quantity());
            InventoryItem saved = inventory.save(item);
            history.save(new InventoryHistory(saved.getProductId(), "RESERVE", -line.quantity(),
                    saved.getQuantity(), "Reserved for order"));
            publishInventoryUpdated(saved);
        }
        return new ReservationResponse(true, "Stock reserved");
    }

    @PostMapping("/release")
    @Transactional
    @Operation(summary = "Release reserved/cancelled stock back into inventory")
    public ReservationResponse release(@Valid @RequestBody ReservationRequest request) {
        for (ReservationLine line : request.items()) {
            inventory.findByProductId(line.productId()).ifPresent(item -> {
                item.setQuantity(item.getQuantity() + line.quantity());
                item.setReservedQuantity(Math.max(0, item.getReservedQuantity() - line.quantity()));
                InventoryItem saved = inventory.save(item);
                history.save(new InventoryHistory(saved.getProductId(), "RELEASE", line.quantity(),
                        saved.getQuantity(), "Order cancelled or payment failed"));
                publishInventoryUpdated(saved);
            });
        }
        return new ReservationResponse(true, "Stock released");
    }

    private void publishInventoryUpdated(InventoryItem item) {
        try {
            String payload = objectMapper.writeValueAsString(Map.of(
                    "type", "inventory.updated",
                    "eventType", "InventoryUpdatedEvent",
                    "productId", item.getProductId(),
                    "productName", item.getProductName(),
                    "quantity", item.getQuantity(),
                    "lowStock", item.getQuantity() <= item.getLowStockThreshold()));
            kafkaTemplate.send("inventory.updated", payload);
        } catch (Exception ex) {
            log.warn("Kafka publish skipped for inventory.updated: {}", ex.getMessage());
        }
    }

    public record StockRequest(@Min(value = 0, message = "Quantity cannot be negative") int quantity) {}

    public record UpsertInventoryRequest(
            @NotNull(message = "productId is required") Long productId,
            @NotBlank(message = "productName is required") String productName,
            @Min(value = 0, message = "Quantity cannot be negative") int quantity) {}

    public record ReservationLine(@NotNull Long productId, @Min(1) int quantity) {}

    public record ReservationRequest(@NotEmpty List<ReservationLine> items) {}

    public record ReservationResponse(boolean reserved, String message) {}
}
