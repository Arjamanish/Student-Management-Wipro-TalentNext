package com.ecommerce.product.controller;

import com.ecommerce.product.entity.Product;
import com.ecommerce.product.entity.ProductImage;
import com.ecommerce.product.repository.ProductRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Comparator;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "http://localhost:3000")
@Tag(name = "Products", description = "Product catalog, search, filtering, sorting, and pagination APIs")
public class ProductController {

    private static final Logger log = LoggerFactory.getLogger(ProductController.class);

    private final ProductRepository products;
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;

    public ProductController(ProductRepository products,
                             KafkaTemplate<String, String> kafkaTemplate,
                             ObjectMapper objectMapper) {
        this.products = products;
        this.kafkaTemplate = kafkaTemplate;
        this.objectMapper = objectMapper;
    }

    @GetMapping
    @Operation(summary = "List products with optional keyword, category, price, and sort filters")
    public List<Product> list(@RequestParam(required = false) String q,
                              @RequestParam(required = false) String category,
                              @RequestParam(required = false) Double minPrice,
                              @RequestParam(required = false) Double maxPrice,
                              @RequestParam(required = false) String sort) {
        return filterAndSort(q, category, minPrice, maxPrice, sort);
    }

    @GetMapping("/paged")
    @Operation(summary = "Paginated product catalog with filters and sorting")
    public PagedProductResponse listPaged(@RequestParam(required = false) String q,
                                          @RequestParam(required = false) String category,
                                          @RequestParam(required = false) Double minPrice,
                                          @RequestParam(required = false) Double maxPrice,
                                          @RequestParam(required = false) String sort,
                                          @RequestParam(defaultValue = "0") int page,
                                          @RequestParam(defaultValue = "8") int size) {
        if (page < 0 || size <= 0 || size > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid pagination parameters");
        }
        List<Product> filtered = filterAndSort(q, category, minPrice, maxPrice, sort);
        int totalElements = filtered.size();
        int totalPages = Math.max(1, (int) Math.ceil((double) totalElements / size));
        int from = Math.min(page * size, totalElements);
        int to = Math.min(from + size, totalElements);
        return new PagedProductResponse(filtered.subList(from, to), page, size, totalElements, totalPages);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get product details and image gallery by ID")
    public Product get(@PathVariable Long id) {
        return products.findById(id).filter(Product::isActive)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create a new product (Admin only)")
    public Product create(@Valid @RequestBody ProductRequest request) {
        Product product = new Product();
        update(product, request);
        Product saved = products.save(product);
        publish("product.created", "ProductCreatedEvent", saved);
        return saved;
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update an existing product (Admin only)")
    public Product update(@PathVariable Long id, @Valid @RequestBody ProductRequest request) {
        Product product = products.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
        update(product, request);
        Product saved = products.save(product);
        publish("product.updated", "ProductUpdatedEvent", saved);
        return saved;
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Archive a product (Admin only)")
    public void delete(@PathVariable Long id) {
        Product product = products.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
        product.setActive(false);
        product.setStatus("ARCHIVED");
        Product saved = products.save(product);
        publish("product.updated", "ProductUpdatedEvent", saved);
    }

    private List<Product> filterAndSort(String q, String category, Double minPrice, Double maxPrice, String sort) {
        if (minPrice != null && minPrice < 0 || maxPrice != null && maxPrice < 0
                || minPrice != null && maxPrice != null && minPrice > maxPrice) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid price range");
        }
        Comparator<Product> comparator = switch (sort == null ? "" : sort) {
            case "price_asc" -> Comparator.comparingDouble(Product::getPrice);
            case "price_desc" -> Comparator.comparingDouble(Product::getPrice).reversed();
            case "rating" -> Comparator.comparingDouble(Product::getAverageRating).reversed();
            case "name" -> Comparator.comparing(Product::getName, String.CASE_INSENSITIVE_ORDER);
            default -> Comparator.comparingLong(Product::getId);
        };

        return products.findByActiveIsTrue().stream()
                .filter(product -> q == null || q.isBlank()
                        || product.getName().toLowerCase().contains(q.trim().toLowerCase())
                        || product.getDescription().toLowerCase().contains(q.trim().toLowerCase())
                        || (product.getCategory() != null && product.getCategory().toLowerCase().contains(q.trim().toLowerCase())))
                .filter(product -> category == null || category.isBlank() || "ALL".equalsIgnoreCase(category)
                        || (product.getCategory() != null && product.getCategory().equalsIgnoreCase(category.trim())))
                .filter(product -> minPrice == null || product.getPrice() >= minPrice)
                .filter(product -> maxPrice == null || product.getPrice() <= maxPrice)
                .sorted(comparator)
                .toList();
    }

    private void update(Product product, ProductRequest request) {
        product.setName(request.name().trim());
        product.setDescription(request.description().trim());
        product.setCategory(request.category() == null || request.category().isBlank()
                ? "General" : request.category().trim());
        product.setPrice(request.price());
        product.setStock(request.stock());
        product.setImageUrl(request.imageUrl());
        product.setActive(true);
        product.setStatus(request.stock() > 0 ? "ACTIVE" : "OUT_OF_STOCK");

        product.getImages().clear();
        if (request.imageUrls() != null && !request.imageUrls().isEmpty()) {
            int order = 0;
            for (String url : request.imageUrls()) {
                if (url != null && !url.isBlank()) {
                    product.getImages().add(new ProductImage(product, url.trim(), order, order == 0));
                    order++;
                }
            }
            if ((product.getImageUrl() == null || product.getImageUrl().isBlank()) && !product.getImages().isEmpty()) {
                product.setImageUrl(product.getImages().get(0).getImageUrl());
            }
        } else if (request.imageUrl() != null && !request.imageUrl().isBlank()) {
            product.getImages().add(new ProductImage(product, request.imageUrl().trim(), 0, true));
        }
    }

    private void publish(String topic, String eventType, Product product) {
        try {
            String payload = objectMapper.writeValueAsString(Map.of(
                    "type", topic,
                    "eventType", eventType,
                    "productId", product.getId(),
                    "name", product.getName(),
                    "category", product.getCategory(),
                    "price", product.getPrice(),
                    "stock", product.getStock(),
                    "status", product.getStatus()));
            kafkaTemplate.send(topic, payload);
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("Unable to serialize product event", exception);
        } catch (RuntimeException exception) {
            log.warn("Kafka publish skipped for {}: {}", topic, exception.getMessage());
        }
    }

    public record ProductRequest(
            @NotBlank(message = "Product name is required") String name,
            @NotBlank(message = "Description is required") String description,
            String category,
            @Min(value = 0, message = "Price cannot be negative") double price,
            @Min(value = 0, message = "Stock cannot be negative") int stock,
            String imageUrl,
            List<String> imageUrls) {}

    public record PagedProductResponse(
            List<Product> items,
            int page,
            int size,
            int totalElements,
            int totalPages) {}
}
