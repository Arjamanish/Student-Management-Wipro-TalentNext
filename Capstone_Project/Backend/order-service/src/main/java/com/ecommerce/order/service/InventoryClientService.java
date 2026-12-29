package com.ecommerce.order.service;

import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@Service
public class InventoryClientService {

    private static final Logger log = LoggerFactory.getLogger(InventoryClientService.class);

    private final RestClient restClient;
    private final CircuitBreakerRegistry circuitBreakerRegistry;

    public InventoryClientService(
            @Value("${services.inventory-url:http://localhost:8086}") String inventoryUrl,
            CircuitBreakerRegistry circuitBreakerRegistry) {
        this.restClient = RestClient.builder().baseUrl(inventoryUrl).build();
        this.circuitBreakerRegistry = circuitBreakerRegistry;
    }

    @CircuitBreaker(name = "inventoryService", fallbackMethod = "reserveFallback")
    public ReservationResult reserveStock(List<ReservationLine> lines, String bearerToken) {
        try {
            var spec = restClient.post().uri("/api/inventory/reserve");
            if (bearerToken != null && !bearerToken.isBlank()) {
                spec = spec.header(HttpHeaders.AUTHORIZATION, bearerToken);
            }
            spec.body(Map.of("items", lines)).retrieve().toBodilessEntity();
            return new ReservationResult(true, false, "Stock reserved synchronously");
        } catch (HttpClientErrorException ex) {
            throw new ResponseStatusException(
                    HttpStatus.valueOf(ex.getStatusCode().value()),
                    ex.getResponseBodyAsString());
        }
    }

    @SuppressWarnings("unused")
    public ReservationResult reserveFallback(List<ReservationLine> lines, String bearerToken, Throwable throwable) {
        if (throwable instanceof ResponseStatusException rse) {
            throw rse;
        }
        log.warn("Resilience4j fallback activated for inventoryService (state={}): {}",
                getCircuitState(), throwable.getMessage());
        return new ReservationResult(false, true,
                "Inventory service unavailable; order queued in PENDING state via circuit breaker fallback");
    }

    @CircuitBreaker(name = "inventoryService", fallbackMethod = "releaseFallback")
    public void releaseStock(List<ReservationLine> lines, String bearerToken) {
        var spec = restClient.post().uri("/api/inventory/release");
        if (bearerToken != null && !bearerToken.isBlank()) {
            spec = spec.header(HttpHeaders.AUTHORIZATION, bearerToken);
        }
        spec.body(Map.of("items", lines)).retrieve().toBodilessEntity();
    }

    @SuppressWarnings("unused")
    public void releaseFallback(List<ReservationLine> lines, String bearerToken, Throwable throwable) {
        log.warn("Resilience4j release fallback triggered (state={}): {}",
                getCircuitState(), throwable.getMessage());
    }

    public String getCircuitState() {
        return circuitBreakerRegistry.circuitBreaker("inventoryService").getState().name();
    }

    public record ReservationLine(Long productId, int quantity) {}

    public record ReservationResult(boolean reserved, boolean fallbackUsed, String message) {}
}
