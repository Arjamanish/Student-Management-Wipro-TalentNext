package com.studenthub.openapi.model;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Schema(description = "StudentHub student entity representation")
public class Student {

    @Schema(description = "Unique student identifier", example = "101", accessMode = Schema.AccessMode.READ_ONLY)
    private Long studentId;

    @NotBlank(message = "Student name is required")
    @Schema(description = "Full name of the student", example = "Aarav Kulkarni")
    private String studentName;

    @NotBlank(message = "Department is required")
    @Schema(description = "Academic department", example = "Computer Science")
    private String department;

    @NotBlank(message = "Email is required")
    @Email(message = "Email must be valid")
    @Schema(description = "University email address", example = "aarav.kulkarni@studenthub.edu")
    private String email;

    @NotNull(message = "Marks are required")
    @Min(0)
    @Max(100)
    @Schema(description = "Percentage marks (0 to 100)", example = "88.5")
    private Double marks;

    public Student() {
    }

    public Student(Long studentId, String studentName, String department, String email, Double marks) {
        this.studentId = studentId;
        this.studentName = studentName;
        this.department = department;
        this.email = email;
        this.marks = marks;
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

    public Double getMarks() {
        return marks;
    }

    public void setMarks(Double marks) {
        this.marks = marks;
    }
}
