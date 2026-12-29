package com.ecommerce.cart.service;

import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class CatalogClientService {

    private static final Logger log = LoggerFactory.getLogger(CatalogClientService.class);

    private final RestClient restClient;

    public CatalogClientService(@Value("${services.product-url:http://localhost:8082}") String productServiceUrl) {
        this.restClient = RestClient.builder().baseUrl(productServiceUrl).build();
    }

    @CircuitBreaker(name = "productService", fallbackMethod = "productFallback")
    public ProductSnapshot getProduct(Long productId) {
        ProductDto dto = restClient.get()
                .uri("/api/products/{id}", productId)
                .retrieve()
                .body(ProductDto.class);
        if (dto == null) {
            throw new IllegalStateException("Empty product payload from product-service");
        }
        return new ProductSnapshot(dto.id(), dto.name(), dto.price(), dto.stock(), dto.active(), false);
    }

    @SuppressWarnings("unused")
    public ProductSnapshot productFallback(Long productId, Throwable throwable) {
        log.warn("Resilience4j fallback triggered for productService (productId={}): {}",
                productId, throwable.getMessage());
        return new ProductSnapshot(productId, null, -1, 0, false, true);
    }

    public record ProductDto(Long id, String name, double price, int stock, boolean active) {}

    public record ProductSnapshot(Long id, String name, double price, int stock, boolean active, boolean fallback) {}
}
