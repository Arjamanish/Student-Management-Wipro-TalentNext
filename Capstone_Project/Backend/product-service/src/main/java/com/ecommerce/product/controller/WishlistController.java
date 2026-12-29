package com.ecommerce.product.controller;

import com.ecommerce.product.config.JwtAuthFilter;
import com.ecommerce.product.entity.Wishlist;
import com.ecommerce.product.entity.WishlistItem;
import com.ecommerce.product.repository.WishlistParentRepository;
import com.ecommerce.product.repository.WishlistRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/wishlist")
@CrossOrigin(origins = "http://localhost:3000")
@Tag(name = "Wishlist", description = "Customer saved items wishlist endpoints")
public class WishlistController {

    private final WishlistParentRepository wishlists;
    private final WishlistRepository wishlist;

    public WishlistController(WishlistParentRepository wishlists, WishlistRepository wishlist) {
        this.wishlists = wishlists;
        this.wishlist = wishlist;
    }

    @GetMapping
    @Operation(summary = "List wishlist items for the authenticated user")
    public List<WishlistItem> list(@RequestParam String userId, Authentication auth) {
        String verifiedUserId = verifyOwnership(userId, auth);
        return wishlist.findByUserIdOrderByCreatedAtDesc(verifiedUserId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Add a product to wishlist")
    public WishlistItem add(@Valid @RequestBody WishlistRequest request, Authentication auth) {
        String userId = verifyOwnership(request.userId(), auth);
        Wishlist parent = wishlists.findByUserId(userId)
                .orElseGet(() -> wishlists.save(new Wishlist(userId)));
        return wishlist.findByUserIdAndProductId(userId, request.productId())
                .orElseGet(() -> wishlist.save(new WishlistItem(
                        parent,
                        userId,
                        request.productId(),
                        request.productName().trim(),
                        request.price(),
                        request.category() == null || request.category().isBlank() ? "General" : request.category().trim()
                )));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Remove a wishlist item by wishlist item ID")
    public void remove(@PathVariable Long id, @RequestParam String userId, Authentication auth) {
        String verifiedUserId = verifyOwnership(userId, auth);
        WishlistItem item = wishlist.findByIdAndUserId(id, verifiedUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Wishlist item not found"));
        wishlist.delete(item);
    }

    @DeleteMapping("/product/{productId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Remove a wishlist item by product ID")
    public void removeByProduct(@PathVariable Long productId, @RequestParam String userId, Authentication auth) {
        String verifiedUserId = verifyOwnership(userId, auth);
        WishlistItem item = wishlist.findByUserIdAndProductId(verifiedUserId, productId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Wishlist item not found"));
        wishlist.delete(item);
    }

    private String verifyOwnership(String userId, Authentication auth) {
        if (userId == null || userId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "userId is required");
        }
        String trimmed = userId.trim();
        if (!JwtAuthFilter.isOwnerOrAdmin(auth, trimmed)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cannot access another customer's wishlist");
        }
        return trimmed;
    }

    public record WishlistRequest(
            @NotBlank(message = "userId is required") String userId,
            @NotNull(message = "productId is required") Long productId,
            @NotBlank(message = "productName is required") String productName,
            @Min(0) double price,
            String category) {}
}
