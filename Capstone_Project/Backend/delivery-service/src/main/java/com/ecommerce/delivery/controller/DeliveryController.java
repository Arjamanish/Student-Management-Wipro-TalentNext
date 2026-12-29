package com.ecommerce.delivery.controller;

import com.ecommerce.delivery.config.JwtAuthFilter;
import com.ecommerce.delivery.entity.DeliveryRecord;
import com.ecommerce.delivery.repository.DeliveryRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/deliveries")
@CrossOrigin(origins = "http://localhost:3000")
@Tag(name = "Deliveries", description = "5-stage shipment tracking and Kafka order.shipped event publisher")
public class DeliveryController {

    private static final Logger log = LoggerFactory.getLogger(DeliveryController.class);
    public static final List<String> STAGES = List.of(
            "PREPARING", "DISPATCHED", "IN_TRANSIT", "OUT_FOR_DELIVERY", "DELIVERED");

    private final DeliveryRepository deliveries;
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;

    public DeliveryController(DeliveryRepository deliveries,
                              KafkaTemplate<String, String> kafkaTemplate,
                              ObjectMapper objectMapper) {
        this.deliveries = deliveries;
        this.kafkaTemplate = kafkaTemplate;
        this.objectMapper = objectMapper;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create tracking record for an order")
    public DeliveryRecord create(@Valid @RequestBody DeliveryRequest request, Authentication auth) {
        String userId = verifyOwnership(request.userId(), auth);
        return deliveries.findByOrderId(request.orderId()).orElseGet(() -> {
            DeliveryRecord saved = deliveries.save(new DeliveryRecord(
                    request.orderId(), userId, request.shippingAddress()));
            publishDeliveryEvent(saved, "delivery-events");
            return saved;
        });
    }

    @GetMapping
    @Operation(summary = "List deliveries for the authenticated customer")
    public List<DeliveryRecord> list(@RequestParam String userId, Authentication auth) {
        return deliveries.findByUserIdOrderByCreatedAtDesc(verifyOwnership(userId, auth));
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List all deliveries across customers (Admin only)")
    public List<DeliveryRecord> listAll() {
        return deliveries.findAllByOrderByCreatedAtDesc();
    }

    @GetMapping("/order/{orderId}")
    @Operation(summary = "Get delivery tracking record by order ID")
    public DeliveryRecord getForOrder(@PathVariable Long orderId, Authentication auth) {
        DeliveryRecord record = deliveries.findByOrderId(orderId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Delivery not found"));
        if (!JwtAuthFilter.isOwnerOrAdmin(auth, record.getUserId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cannot access another customer's delivery");
        }
        return record;
    }

    @PutMapping("/order/{orderId}/status")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Set delivery stage explicitly (Admin only)")
    public DeliveryRecord updateStatus(@PathVariable Long orderId, @Valid @RequestBody StageRequest request) {
        String stage = request.status().trim().toUpperCase();
        if (!STAGES.contains(stage)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported delivery stage: " + stage);
        }
        DeliveryRecord record = deliveries.findByOrderId(orderId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Delivery not found"));
        record.setStatus(stage);
        DeliveryRecord saved = deliveries.save(record);
        publishDeliveryEvent(saved, "DISPATCHED".equals(stage) ? "order.shipped" : "delivery-events");
        return saved;
    }

    @PostMapping("/order/{orderId}/advance")
    @Operation(summary = "Advance delivery to the next stage")
    public DeliveryRecord advanceStage(@PathVariable Long orderId, Authentication auth) {
        DeliveryRecord record = deliveries.findByOrderId(orderId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Delivery not found"));
        if (!JwtAuthFilter.isOwnerOrAdmin(auth, record.getUserId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cannot modify another customer's delivery");
        }
        int currentIndex = STAGES.indexOf(record.getStatus());
        if (currentIndex >= 0 && currentIndex < STAGES.size() - 1) {
            String nextStage = STAGES.get(currentIndex + 1);
            record.setStatus(nextStage);
            record = deliveries.save(record);
            publishDeliveryEvent(record, "DISPATCHED".equals(nextStage) ? "order.shipped" : "delivery-events");
        }
        return record;
    }

    private String verifyOwnership(String userId, Authentication auth) {
        if (userId == null || userId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "userId is required");
        }
        String trimmed = userId.trim();
        if (!JwtAuthFilter.isOwnerOrAdmin(auth, trimmed)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cannot access another customer's deliveries");
        }
        return trimmed;
    }

    private void publishDeliveryEvent(DeliveryRecord record, String topic) {
        try {
            String eventType = "order.shipped".equals(topic) ? "OrderShippedEvent" : "DeliveryUpdatedEvent";
            String type = "order.shipped".equals(topic) ? "order.shipped" : "delivery.updated";
            String payload = objectMapper.writeValueAsString(Map.of(
                    "type", type,
                    "eventType", eventType,
                    "orderId", record.getOrderId(),
                    "userId", record.getUserId(),
                    "trackingNumber", record.getTrackingNumber(),
                    "status", record.getStatus()));
            kafkaTemplate.send(topic, payload);
            if ("order.shipped".equals(topic)) {
                kafkaTemplate.send("delivery-events", payload);
            }
        } catch (JsonProcessingException ex) {
            throw new IllegalStateException("Unable to serialize delivery event", ex);
        } catch (RuntimeException ex) {
            log.warn("Kafka publish skipped for delivery event: {}", ex.getMessage());
        }
    }

    public record DeliveryRequest(
            @NotNull(message = "orderId is required") Long orderId,
            @NotBlank(message = "userId is required") String userId,
            String shippingAddress) {}

    public record StageRequest(@NotBlank(message = "status is required") String status) {}
}
