package com.ecommerce.notification.repository;

import com.ecommerce.notification.entity.NotificationRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface NotificationRepository extends JpaRepository<NotificationRecord, Long> {
    List<NotificationRecord> findTop100ByOrderByIdDesc();
    Optional<NotificationRecord> findByEventKey(String eventKey);
}
