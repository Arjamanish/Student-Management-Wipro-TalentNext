package com.ecommerce.payment.controller;

import com.ecommerce.payment.config.JwtAuthFilter;
import com.ecommerce.payment.entity.PaymentTransaction;
import com.ecommerce.payment.repository.PaymentRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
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
@RequestMapping("/api/payments")
@CrossOrigin(origins = "http://localhost:3000")
@Tag(name = "Payments", description = "Simulated payment gateway, idempotency, verification, and refund APIs")
public class PaymentController {

    private static final Logger log = LoggerFactory.getLogger(PaymentController.class);

    private final PaymentRepository payments;
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;

    public PaymentController(PaymentRepository payments,
                             KafkaTemplate<String, String> kafkaTemplate,
                             ObjectMapper objectMapper) {
        this.payments = payments;
        this.kafkaTemplate = kafkaTemplate;
        this.objectMapper = objectMapper;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Initiate and verify simulated payment (supports idempotency and failure simulation)")
    public PaymentTransaction pay(@Valid @RequestBody PaymentRequest request, Authentication auth) {
        String userId = verifyOwnership(request.userId(), auth);

        if (request.idempotencyKey() != null && !request.idempotencyKey().isBlank()) {
            var existingByKey = payments.findByIdempotencyKey(request.idempotencyKey().trim());
            if (existingByKey.isPresent()) {
                return existingByKey.get();
            }
        }
        var existingByOrder = payments.findByOrderId(request.orderId());
        if (existingByOrder.isPresent()) {
            return existingByOrder.get();
        }

        boolean shouldFail = Boolean.TRUE.equals(request.simulateFailure());
        String status = shouldFail ? "FAILED" : "SUCCESSFUL";
        String failureReason = shouldFail ? "Simulated payment gateway authorization decline" : null;

        PaymentTransaction saved = payments.save(new PaymentTransaction(
                request.orderId(), userId, request.amount(), request.paymentMethod(),
                status, failureReason, request.idempotencyKey()));

        if (shouldFail) {
            publishPaymentEvent("payment.failed", "PaymentFailedEvent", saved);
        } else {
            publishPaymentEvent("payment.successful", "PaymentSuccessfulEvent", saved);
        }
        return saved;
    }

    @PostMapping("/verify")
    @Operation(summary = "Verify a payment transaction by transactionId")
    public PaymentTransaction verify(@Valid @RequestBody VerifyRequest request, Authentication auth) {
        PaymentTransaction tx = payments.findByTransactionId(request.transactionId().trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Transaction not found"));
        if (!JwtAuthFilter.isOwnerOrAdmin(auth, tx.getUserId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cannot verify another customer's payment");
        }
        return tx;
    }

    @PostMapping("/order/{orderId}/refund")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Refund a successful order payment (Admin only)")
    public PaymentTransaction refund(@PathVariable Long orderId) {
        PaymentTransaction tx = payments.findByOrderId(orderId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Payment not found"));
        if (!"SUCCESSFUL".equals(tx.getStatus()) && !"PAID".equals(tx.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Only successful payments can be refunded (current: " + tx.getStatus() + ")");
        }
        tx.setStatus("REFUNDED");
        return payments.save(tx);
    }

    @GetMapping
    @Operation(summary = "List payment history for the authenticated customer")
    public List<PaymentTransaction> list(@RequestParam String userId, Authentication auth) {
        return payments.findByUserIdOrderByCreatedAtDesc(verifyOwnership(userId, auth));
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List all payment records (Admin only)")
    public List<PaymentTransaction> listAll() {
        return payments.findAllByOrderByCreatedAtDesc();
    }

    @GetMapping("/order/{orderId}")
    @Operation(summary = "Get payment record for an order")
    public PaymentTransaction getForOrder(@PathVariable Long orderId, Authentication auth) {
        PaymentTransaction tx = payments.findByOrderId(orderId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Payment not found"));
        if (!JwtAuthFilter.isOwnerOrAdmin(auth, tx.getUserId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cannot access another customer's payment");
        }
        return tx;
    }

    private String verifyOwnership(String userId, Authentication auth) {
        if (userId == null || userId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "userId is required");
        }
        String trimmed = userId.trim();
        if (!JwtAuthFilter.isOwnerOrAdmin(auth, trimmed)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cannot access another customer's payments");
        }
        return trimmed;
    }

    private void publishPaymentEvent(String topic, String eventType, PaymentTransaction payment) {
        try {
            String payload = objectMapper.writeValueAsString(Map.of(
                    "type", topic,
                    "eventType", eventType,
                    "orderId", payment.getOrderId(),
                    "userId", payment.getUserId(),
                    "amount", payment.getAmount(),
                    "paymentMethod", payment.getPaymentMethod(),
                    "transactionId", payment.getTransactionId(),
                    "status", payment.getStatus()));
            kafkaTemplate.send(topic, payload);
        } catch (JsonProcessingException ex) {
            throw new IllegalStateException("Unable to serialize payment event", ex);
        } catch (RuntimeException ex) {
            log.warn("Kafka publish skipped for {}: {}", topic, ex.getMessage());
        }
    }

    public record PaymentRequest(
            @NotNull(message = "orderId is required") Long orderId,
            @NotBlank(message = "userId is required") String userId,
            @DecimalMin(value = "0.01", message = "Amount must be greater than zero") double amount,
            String paymentMethod,
            String idempotencyKey,
            Boolean simulateFailure) {}

    public record VerifyRequest(@NotBlank(message = "transactionId is required") String transactionId) {}
}
