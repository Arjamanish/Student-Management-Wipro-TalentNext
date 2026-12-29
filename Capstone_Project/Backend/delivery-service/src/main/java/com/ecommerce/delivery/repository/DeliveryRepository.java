package com.ecommerce.delivery.repository;

import com.ecommerce.delivery.entity.DeliveryRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DeliveryRepository extends JpaRepository<DeliveryRecord, Long> {
    Optional<DeliveryRecord> findByOrderId(Long orderId);
    List<DeliveryRecord> findByUserIdOrderByCreatedAtDesc(String userId);
    List<DeliveryRecord> findAllByOrderByCreatedAtDesc();
}
