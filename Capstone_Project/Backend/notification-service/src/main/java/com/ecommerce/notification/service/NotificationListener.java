package com.ecommerce.notification.service;

import com.ecommerce.notification.entity.NotificationRecord;
import com.ecommerce.notification.repository.NotificationRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.KafkaHeaders;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.List;

@Component
public class NotificationListener {

    private static final Logger logger = LoggerFactory.getLogger(NotificationListener.class);

    private final NotificationRepository repository;
    private final ObjectMapper objectMapper;

    public NotificationListener(NotificationRepository repository, ObjectMapper objectMapper) {
        this.repository = repository;
        this.objectMapper = objectMapper;
    }

    @KafkaListener(topics = {
            "product.created",
            "product.updated",
            "order.placed",
            "payment.successful",
            "payment.failed",
            "inventory.updated",
            "order.shipped",
            "delivery-events"
    })
    @Transactional
    public void onMessage(String message,
                          @Header(name = KafkaHeaders.RECEIVED_TOPIC, required = false) String topic) {
        String resolvedTopic = topic == null ? "domain-events" : topic;
        String eventKey = hashKey(resolvedTopic + "|" + message);
        if (repository.findByEventKey(eventKey).isPresent()) {
            logger.debug("Skipping duplicate Kafka notification event {}", eventKey);
            return;
        }
        logger.info("Consumed Kafka event on topic={}: {}", resolvedTopic, message);
        NotificationRecord record = parse(eventKey, resolvedTopic, message);
        repository.save(record);
    }

    public List<NotificationRecord> recentEvents(String userId, boolean isAdmin) {
        List<NotificationRecord> all = repository.findTop100ByOrderByIdDesc();
        if (isAdmin && (userId == null || userId.isBlank())) {
            return all;
        }
        if (userId == null || userId.isBlank()) {
            return List.of();
        }
        String trimmed = userId.trim();
        return all.stream()
                .filter(e -> e.getUserId() == null || e.getUserId().isBlank() || trimmed.equals(e.getUserId()))
                .toList();
    }

    @Transactional
    public NotificationRecord markRead(Long id) {
        NotificationRecord record = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Notification not found"));
        record.setReadFlag(true);
        return repository.save(record);
    }

    private NotificationRecord parse(String eventKey, String topic, String raw) {
        try {
            JsonNode root = objectMapper.readTree(raw);
            String type = root.path("type").asText(topic);
            String userId = root.hasNonNull("userId") ? root.get("userId").asText() : "";
            String summary = switch (type) {
                case "order.placed", "order.created" ->
                        "Order #" + root.path("orderId").asText() + " placed ($" + root.path("total").asText() + ")";
                case "order.status_updated" ->
                        "Order #" + root.path("orderId").asText() + " status updated to " + root.path("status").asText();
                case "order.cancelled" ->
                        "Order #" + root.path("orderId").asText() + " cancelled";
                case "payment.successful", "payment.completed" ->
                        "Payment " + root.path("transactionId").asText() + " confirmed for Order #" + root.path("orderId").asText();
                case "payment.failed" ->
                        "Payment failed for Order #" + root.path("orderId").asText();
                case "order.shipped", "delivery.updated" ->
                        "Shipment " + root.path("trackingNumber").asText() + " for Order #" + root.path("orderId").asText()
                                + " is " + root.path("status").asText();
                case "product.created" ->
                        "New product launched: " + root.path("name").asText();
                case "product.updated" ->
                        "Catalog updated: " + root.path("name").asText();
                case "inventory.updated" ->
                        (root.path("lowStock").asBoolean(false) ? "Low stock alert: " : "Inventory updated: ")
                                + root.path("productName").asText() + " (" + root.path("quantity").asText() + " left)";
                default -> raw;
            };
            return new NotificationRecord(eventKey, topic, type, userId, summary);
        } catch (Exception ex) {
            return new NotificationRecord(eventKey, topic, "raw", "", raw);
        }
    }

    private static String hashKey(String input) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256")
                    .digest(input.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (Exception ex) {
            return String.valueOf(input.hashCode());
        }
    }
}
