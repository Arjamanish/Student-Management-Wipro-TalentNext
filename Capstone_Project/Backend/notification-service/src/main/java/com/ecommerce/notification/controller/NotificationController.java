package com.ecommerce.notification.controller;

import com.ecommerce.notification.config.JwtAuthFilter;
import com.ecommerce.notification.entity.NotificationRecord;
import com.ecommerce.notification.service.NotificationListener;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "http://localhost:3000")
@Tag(name = "Notifications", description = "Kafka-driven customer and admin notification feed")
public class NotificationController {

    private final NotificationListener listener;

    public NotificationController(NotificationListener listener) {
        this.listener = listener;
    }

    @GetMapping("/recent")
    @Operation(summary = "Fetch persisted notifications for the authenticated user (or all for Admin)")
    public List<NotificationRecord> recent(@RequestParam(required = false) String userId, Authentication auth) {
        boolean isAdmin = auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
        if (userId != null && !userId.isBlank() && !JwtAuthFilter.isOwnerOrAdmin(auth, userId.trim())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cannot view another customer's notifications");
        }
        return listener.recentEvents(userId, isAdmin);
    }

    @PutMapping("/{id}/read")
    @Operation(summary = "Mark a notification as read")
    public NotificationRecord markRead(@PathVariable Long id) {
        try {
            return listener.markRead(id);
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, ex.getMessage());
        }
    }
}
