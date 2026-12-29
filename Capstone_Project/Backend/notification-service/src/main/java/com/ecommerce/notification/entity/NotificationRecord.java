package com.ecommerce.notification.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "notifications")
public class NotificationRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "event_key", unique = true, length = 128)
    private String eventKey;

    @Column(nullable = false, length = 64)
    private String topic;

    @Column(name = "event_type", nullable = false, length = 64)
    private String type;

    @Column(name = "user_id", length = 64)
    private String userId;

    @Column(nullable = false, length = 500)
    private String message;

    @Column(name = "read_flag", nullable = false)
    private boolean readFlag = false;

    @Column(name = "received_at", nullable = false)
    private String receivedAt;

    protected NotificationRecord() {}

    public NotificationRecord(String eventKey, String topic, String type, String userId, String message) {
        this.eventKey = eventKey;
        this.topic = topic;
        this.type = type;
        this.userId = userId;
        this.message = message;
        this.receivedAt = Instant.now().toString();
    }

    public Long getId() { return id; }
    public String getEventKey() { return eventKey; }
    public String getTopic() { return topic; }
    public String getType() { return type; }
    public String getUserId() { return userId; }
    public String getMessage() { return message; }
    public boolean isReadFlag() { return readFlag; }
    public void setReadFlag(boolean readFlag) { this.readFlag = readFlag; }
    public String getReceivedAt() { return receivedAt; }
}
