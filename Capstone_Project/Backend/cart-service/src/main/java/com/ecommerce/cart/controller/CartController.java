package com.ecommerce.cart.controller;

import com.ecommerce.cart.config.JwtAuthFilter;
import com.ecommerce.cart.entity.Cart;
import com.ecommerce.cart.entity.CartItem;
import com.ecommerce.cart.repository.CartItemRepository;
import com.ecommerce.cart.repository.CartRepository;
import com.ecommerce.cart.service.CatalogClientService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = "http://localhost:3000")
@Tag(name = "Shopping Cart", description = "Authoritative backend cart, stock check, and totals API")
public class CartController {

    private final CartRepository carts;
    private final CartItemRepository items;
    private final CatalogClientService catalogClient;

    public CartController(CartRepository carts,
                          CartItemRepository items,
                          CatalogClientService catalogClient) {
        this.carts = carts;
        this.items = items;
        this.catalogClient = catalogClient;
    }

    @GetMapping
    @Operation(summary = "List cart items for the authenticated user")
    public List<CartItem> list(@RequestParam String userId, Authentication auth) {
        return items.findByUserIdOrderByIdAsc(verifyOwnership(userId, auth));
    }

    @GetMapping("/summary")
    @Operation(summary = "Retrieve cart items with backend-computed subtotal, discount, and total")
    public CartSummaryResponse summary(@RequestParam String userId,
                                       @RequestParam(required = false) String promoCode,
                                       Authentication auth) {
        String verifiedUserId = verifyOwnership(userId, auth);
        Cart cart = carts.findByUserId(verifiedUserId).orElseGet(() -> carts.save(new Cart(verifiedUserId)));
        if (promoCode != null) {
            cart.setPromoCode(promoCode.isBlank() ? null : promoCode.trim().toUpperCase());
            carts.save(cart);
        }

        List<CartItem> cartItems = items.findByUserIdOrderByIdAsc(verifiedUserId);
        double subtotal = round2(cartItems.stream().mapToDouble(i -> i.getPrice() * i.getQuantity()).sum());
        String activePromo = cart.getPromoCode();
        double discount = 0.0;
        if ("SAVE10".equalsIgnoreCase(activePromo)) {
            discount = round2(subtotal * 0.10);
        } else if (subtotal >= 150.0) {
            discount = round2(subtotal * 0.05);
            activePromo = activePromo == null ? "AUTO5" : activePromo;
        }
        double total = round2(Math.max(0.0, subtotal - discount));
        int itemCount = cartItems.stream().mapToInt(CartItem::getQuantity).sum();
        return new CartSummaryResponse(cartItems, subtotal, discount, activePromo, total, itemCount);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Add product to cart using authoritative product price and stock validation")
    public CartItem add(@Valid @RequestBody CartRequest request, Authentication auth) {
        String userId = verifyOwnership(request.userId(), auth);
        CatalogClientService.ProductSnapshot snapshot = catalogClient.getProduct(request.productId());
        if (snapshot.fallback()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Product catalog is temporarily unavailable. Please try again shortly.");
        }
        if (!snapshot.active()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Product is no longer available");
        }

        Cart cart = carts.findByUserId(userId).orElseGet(() -> carts.save(new Cart(userId)));
        CartItem item = items.findByUserIdAndProductId(userId, request.productId())
                .orElseGet(() -> new CartItem(cart, userId, snapshot.id(), snapshot.name(), snapshot.price(), 0));

        int nextQty = item.getQuantity() + request.quantity();
        if (nextQty > snapshot.stock()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Insufficient stock for " + snapshot.name() + " (available: " + snapshot.stock() + ")");
        }
        item.setProductName(snapshot.name());
        item.setPrice(snapshot.price());
        item.setQuantity(nextQty);
        return items.save(item);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update cart item quantity with backend stock validation")
    public CartItem updateQuantity(@PathVariable Long id,
                                   @RequestParam String userId,
                                   @Valid @RequestBody QuantityRequest request,
                                   Authentication auth) {
        String verifiedUserId = verifyOwnership(userId, auth);
        CartItem item = items.findByIdAndUserId(id, verifiedUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cart item not found"));
        if (request.quantity() <= 0) {
            items.delete(item);
            throw new ResponseStatusException(HttpStatus.NO_CONTENT);
        }
        CatalogClientService.ProductSnapshot snapshot = catalogClient.getProduct(item.getProductId());
        if (!snapshot.fallback()) {
            if (!snapshot.active()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Product is no longer available");
            }
            if (request.quantity() > snapshot.stock()) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Insufficient stock for " + snapshot.name() + " (available: " + snapshot.stock() + ")");
            }
            item.setPrice(snapshot.price());
            item.setProductName(snapshot.name());
        }
        item.setQuantity(request.quantity());
        return items.save(item);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Remove a single cart item")
    public void remove(@PathVariable Long id, @RequestParam String userId, Authentication auth) {
        String verifiedUserId = verifyOwnership(userId, auth);
        CartItem item = items.findByIdAndUserId(id, verifiedUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cart item not found"));
        items.delete(item);
    }

    @DeleteMapping
    @Transactional
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Clear all items in the authenticated customer's cart")
    public void clear(@RequestParam String userId, Authentication auth) {
        String verifiedUserId = verifyOwnership(userId, auth);
        items.deleteByUserId(verifiedUserId);
    }

    private String verifyOwnership(String userId, Authentication auth) {
        if (userId == null || userId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "userId is required");
        }
        String trimmed = userId.trim();
        if (!JwtAuthFilter.isOwnerOrAdmin(auth, trimmed)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cannot access another customer's cart");
        }
        return trimmed;
    }

    private static double round2(double value) {
        return Math.round(value * 100.0) / 100.0;
    }

    public record CartRequest(
            @NotBlank(message = "userId is required") String userId,
            @NotNull(message = "productId is required") @Min(1) Long productId,
            String productName,
            Double price,
            @Min(1) int quantity) {}

    public record QuantityRequest(@Min(0) int quantity) {}

    public record CartSummaryResponse(
            List<CartItem> items,
            double subtotal,
            double discount,
            String promoCode,
            double total,
            int itemCount) {}
}
