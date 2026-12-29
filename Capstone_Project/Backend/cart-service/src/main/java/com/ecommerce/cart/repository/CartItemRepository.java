package com.ecommerce.cart.repository;

import com.ecommerce.cart.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {
    List<CartItem> findByUserIdOrderByIdAsc(String userId);
    Optional<CartItem> findByUserIdAndProductId(String userId, Long productId);
    Optional<CartItem> findByIdAndUserId(Long id, String userId);
    void deleteByUserId(String userId);
}
