package com.ecommerce.order.repository;

import com.ecommerce.order.entity.OrderRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<OrderRecord, Long> {
    List<OrderRecord> findByUserIdOrderByCreatedAtDesc(String userId);
    List<OrderRecord> findAllByOrderByCreatedAtDesc();
    Optional<OrderRecord> findByIdempotencyKey(String idempotencyKey);
}
