package com.ecommerce.product.service;

import com.ecommerce.product.repository.ProductRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class ProductOrderListener {

    private static final Logger log = LoggerFactory.getLogger(ProductOrderListener.class);

    private final ProductRepository products;
    private final ObjectMapper objectMapper;

    public ProductOrderListener(ProductRepository products, ObjectMapper objectMapper) {
        this.products = products;
        this.objectMapper = objectMapper;
    }

    @KafkaListener(topics = {"order.placed", "inventory.updated"}, groupId = "product-service-stock")
    public void onOrderOrInventoryEvent(String message) {
        try {
            JsonNode root = objectMapper.readTree(message);
            String type = root.path("type").asText();
            if ("inventory.updated".equals(type) || root.has("quantity") && root.has("productId")) {
                long productId = root.path("productId").asLong(-1);
                int newQty = root.path("quantity").asInt(-1);
                if (productId > 0 && newQty >= 0) {
                    products.findById(productId).ifPresent(product -> {
                        product.setStock(newQty);
                        product.setStatus(newQty > 0 ? "ACTIVE" : "OUT_OF_STOCK");
                        products.save(product);
                    });
                }
            } else if ("order.placed".equals(type) || "order.created".equals(type)) {
                for (JsonNode item : root.path("items")) {
                    long productId = item.path("productId").asLong(-1);
                    int qty = item.path("quantity").asInt(0);
                    if (productId > 0 && qty > 0) {
                        products.findById(productId).ifPresent(product -> {
                            int remaining = Math.max(0, product.getStock() - qty);
                            product.setStock(remaining);
                            product.setStatus(remaining > 0 ? "ACTIVE" : "OUT_OF_STOCK");
                            products.save(product);
                        });
                    }
                }
            }
        } catch (Exception ex) {
            log.warn("Failed to process catalog sync event in product-service: {}", ex.getMessage());
        }
    }
}
