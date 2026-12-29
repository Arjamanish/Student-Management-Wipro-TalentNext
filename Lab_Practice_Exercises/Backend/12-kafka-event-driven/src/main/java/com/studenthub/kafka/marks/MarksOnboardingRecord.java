package com.studenthub.kafka.marks;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * Persisted by the Marks Service Kafka consumer upon receiving StudentRegisteredEvent.
 */
@Entity
@Table(name = "marks_onboarding_records")
public class MarksOnboardingRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long studentId;
    private String studentName;
    private String department;
    private Double score;
    private String status;

    public MarksOnboardingRecord() {
    }

    public MarksOnboardingRecord(Long studentId, String studentName, String department, Double score, String status) {
        this.studentId = studentId;
        this.studentName = studentName;
        this.department = department;
        this.score = score;
        this.status = status;
    }

    public Long getId() {
        return id;
    }

    public Long getStudentId() {
        return studentId;
    }

    public String getStudentName() {
        return studentName;
    }

    public String getDepartment() {
        return department;
    }

    public Double getScore() {
        return score;
    }

    public String getStatus() {
        return status;
    }
}
