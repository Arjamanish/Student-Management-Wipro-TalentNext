package com.ecommerce.order.service;

import com.ecommerce.order.repository.OrderRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Component
public class OrderEventListener {

    private static final Logger log = LoggerFactory.getLogger(OrderEventListener.class);

    private final OrderRepository orders;
    private final InventoryClientService inventoryClient;
    private final ObjectMapper objectMapper;

    public OrderEventListener(OrderRepository orders,
                              InventoryClientService inventoryClient,
                              ObjectMapper objectMapper) {
        this.orders = orders;
        this.inventoryClient = inventoryClient;
        this.objectMapper = objectMapper;
    }

    @KafkaListener(topics = {"payment.successful", "payment.failed", "order.shipped", "delivery-events"},
                   groupId = "order-service-sync")
    @Transactional
    public void onDomainEvent(String message) {
        try {
            JsonNode root = objectMapper.readTree(message);
            String type = root.path("type").asText();
            long orderId = root.path("orderId").asLong(-1);
            if (orderId <= 0) {
                return;
            }
            if ("payment.successful".equals(type) || "payment.completed".equals(type)) {
                orders.findById(orderId).ifPresent(order -> {
                    if ("PENDING".equals(order.getStatus()) || "PENDING_PAYMENT".equals(order.getStatus())) {
                        order.setStatus("CONFIRMED");
                        orders.save(order);
                    }
                });
            } else if ("payment.failed".equals(type)) {
                orders.findById(orderId).ifPresent(order -> {
                    order.setStatus("FAILED");
                    orders.save(order);
                    if (!order.getItems().isEmpty()) {
                        List<InventoryClientService.ReservationLine> lines = order.getItems().stream()
                                .map(i -> new InventoryClientService.ReservationLine(i.getProductId(), i.getQuantity()))
                                .toList();
                        inventoryClient.releaseStock(lines, null);
                    }
                });
            } else if ("order.shipped".equals(type) || "delivery.updated".equals(type)) {
                String deliveryStatus = root.path("status").asText("");
                String nextOrderStatus = switch (deliveryStatus) {
                    case "DISPATCHED", "IN_TRANSIT", "OUT_FOR_DELIVERY", "SHIPPED" -> "SHIPPED";
                    case "DELIVERED" -> "DELIVERED";
                    default -> null;
                };
                if (nextOrderStatus != null) {
                    orders.findById(orderId).ifPresent(order -> {
                        order.setStatus(nextOrderStatus);
                        orders.save(order);
                    });
                }
            }
        } catch (Exception ex) {
            log.warn("Failed to process domain event in order-service: {}", ex.getMessage());
        }
    }
}
