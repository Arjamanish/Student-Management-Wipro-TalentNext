package com.studenthub.kafka.event;

import java.time.Instant;

/**
 * Domain event published to the student-events Kafka topic when a student registers.
 */
public class StudentRegisteredEvent {

    private Long studentId;
    private String studentName;
    private String department;
    private String email;
    private Double initialMarks;
    private Instant registeredAt;

    public StudentRegisteredEvent() {
    }

    public StudentRegisteredEvent(Long studentId, String studentName, String department,
                                  String email, Double initialMarks, Instant registeredAt) {
        this.studentId = studentId;
        this.studentName = studentName;
        this.department = department;
        this.email = email;
        this.initialMarks = initialMarks;
        this.registeredAt = registeredAt;
    }

    public Long getStudentId() {
        return studentId;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public Double getInitialMarks() {
        return initialMarks;
    }

    public void setInitialMarks(Double initialMarks) {
        this.initialMarks = initialMarks;
    }

    public Instant getRegisteredAt() {
        return registeredAt;
    }

    public void setRegisteredAt(Instant registeredAt) {
        this.registeredAt = registeredAt;
    }
}
