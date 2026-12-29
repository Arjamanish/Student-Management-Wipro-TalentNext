package com.ecommerce.product.repository;

import com.ecommerce.product.entity.Wishlist;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface WishlistParentRepository extends JpaRepository<Wishlist, Long> {
    Optional<Wishlist> findByUserId(String userId);
}
