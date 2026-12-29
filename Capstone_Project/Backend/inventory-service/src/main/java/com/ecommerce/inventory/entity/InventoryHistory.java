package com.ecommerce.inventory.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "inventory_history")
public class InventoryHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "product_id", nullable = false)
    private Long productId;

    @Column(name = "change_type", nullable = false, length = 32)
    private String changeType;

    @Column(name = "delta_quantity", nullable = false)
    private int deltaQuantity;

    @Column(name = "resulting_quantity", nullable = false)
    private int resultingQuantity;

    @Column(length = 255)
    private String reason;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    protected InventoryHistory() {}

    public InventoryHistory(Long productId, String changeType, int deltaQuantity, int resultingQuantity, String reason) {
        this.productId = productId;
        this.changeType = changeType;
        this.deltaQuantity = deltaQuantity;
        this.resultingQuantity = resultingQuantity;
        this.reason = reason;
    }

    @PrePersist
    void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public Long getProductId() { return productId; }
    public String getChangeType() { return changeType; }
    public int getDeltaQuantity() { return deltaQuantity; }
    public int getResultingQuantity() { return resultingQuantity; }
    public String getReason() { return reason; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
