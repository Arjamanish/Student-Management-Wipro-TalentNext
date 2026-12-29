package com.ecommerce.product.controller;

import com.ecommerce.product.config.JwtAuthFilter;
import com.ecommerce.product.entity.Product;
import com.ecommerce.product.entity.ProductReview;
import com.ecommerce.product.repository.ProductRepository;
import com.ecommerce.product.repository.ProductReviewRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/products/{productId}/reviews")
@CrossOrigin(origins = "http://localhost:3000")
@Tag(name = "Product Reviews", description = "Customer ratings and review management")
public class ReviewController {

    private final ProductRepository products;
    private final ProductReviewRepository reviews;

    public ReviewController(ProductRepository products, ProductReviewRepository reviews) {
        this.products = products;
        this.reviews = reviews;
    }

    @GetMapping
    @Operation(summary = "List reviews for a product")
    public List<ProductReview> list(@PathVariable Long productId) {
        if (!products.existsById(productId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found");
        }
        return reviews.findByProductIdOrderByCreatedAtDesc(productId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Submit a rating and review for a product")
    public ProductReview create(@PathVariable Long productId,
                                @Valid @RequestBody ReviewRequest request,
                                Authentication auth) {
        if (!JwtAuthFilter.isOwnerOrAdmin(auth, request.userId().trim())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cannot submit a review for another user");
        }
        Product product = products.findById(productId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
        ProductReview saved = reviews.save(new ProductReview(
                productId,
                request.userId().trim(),
                request.reviewerName().trim(),
                request.rating(),
                request.comment().trim()
        ));
        List<ProductReview> all = reviews.findByProductIdOrderByCreatedAtDesc(productId);
        double avg = all.stream().mapToInt(ProductReview::getRating).average().orElse(0.0);
        product.setReviewCount(all.size());
        product.setAverageRating(Math.round(avg * 10.0) / 10.0);
        products.save(product);
        return saved;
    }

    public record ReviewRequest(
            @NotBlank(message = "userId is required") String userId,
            @NotBlank(message = "reviewerName is required") String reviewerName,
            @Min(value = 1, message = "Rating must be 1 to 5") @Max(value = 5, message = "Rating must be 1 to 5") int rating,
            @NotBlank(message = "Review comment is required") String comment) {}
}
