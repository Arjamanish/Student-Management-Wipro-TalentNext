package com.ecommerce.inventory.service;

import com.ecommerce.inventory.entity.InventoryHistory;
import com.ecommerce.inventory.entity.InventoryItem;
import com.ecommerce.inventory.repository.InventoryHistoryRepository;
import com.ecommerce.inventory.repository.InventoryRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@Component
public class InventoryEventListener {

    private static final Logger log = LoggerFactory.getLogger(InventoryEventListener.class);

    private final InventoryRepository inventory;
    private final InventoryHistoryRepository history;
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;

    public InventoryEventListener(InventoryRepository inventory,
                                  InventoryHistoryRepository history,
                                  KafkaTemplate<String, String> kafkaTemplate,
                                  ObjectMapper objectMapper) {
        this.inventory = inventory;
        this.history = history;
        this.kafkaTemplate = kafkaTemplate;
        this.objectMapper = objectMapper;
    }

    @KafkaListener(topics = "order.placed", groupId = "inventory-service-orders")
    @Transactional
    public void onOrderEvent(String message) {
        try {
            JsonNode root = objectMapper.readTree(message);
            String type = root.path("type").asText();
            if (!"order.placed".equals(type) && !"order.created".equals(type)) {
                return;
            }
            if (root.path("alreadyReserved").asBoolean(false)) {
                return;
            }
            for (JsonNode line : root.path("items")) {
                long productId = line.path("productId").asLong(-1);
                int qty = line.path("quantity").asInt(0);
                if (productId <= 0 || qty <= 0) {
                    continue;
                }
                inventory.findByProductId(productId).ifPresent(item -> {
                    int remaining = Math.max(0, item.getQuantity() - qty);
                    item.setQuantity(remaining);
                    InventoryItem saved = inventory.save(item);
                    history.save(new InventoryHistory(productId, "ORDER_DEDUCTION", -qty, remaining,
                            "Order #" + root.path("orderId").asText()));
                    publishInventoryUpdated(saved);
                });
            }
        } catch (Exception ex) {
            log.warn("Failed to process order event in inventory-service: {}", ex.getMessage());
        }
    }

    @KafkaListener(topics = {"product.created", "product.updated"}, groupId = "inventory-service-products")
    @Transactional
    public void onProductEvent(String message) {
        try {
            JsonNode root = objectMapper.readTree(message);
            String type = root.path("type").asText();
            if (!"product.created".equals(type) && !"product.updated".equals(type)) {
                return;
            }
            long productId = root.path("productId").asLong(-1);
            String name = root.path("name").asText("");
            int stock = root.path("stock").asInt(0);
            if (productId <= 0 || name.isBlank()) {
                return;
            }
            InventoryItem item = inventory.findByProductId(productId)
                    .orElseGet(() -> new InventoryItem(productId, name, stock));
            int delta = stock - item.getQuantity();
            item.setProductName(name);
            item.setQuantity(stock);
            InventoryItem saved = inventory.save(item);
            if (delta != 0) {
                history.save(new InventoryHistory(productId, "CATALOG_SYNC", delta, stock, "Synced from product-service"));
            }
            publishInventoryUpdated(saved);
        } catch (Exception ex) {
            log.warn("Failed to process product event in inventory-service: {}", ex.getMessage());
        }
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
}
