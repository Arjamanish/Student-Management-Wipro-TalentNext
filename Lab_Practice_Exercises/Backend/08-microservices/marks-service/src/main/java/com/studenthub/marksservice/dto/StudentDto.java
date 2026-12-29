package com.studenthub.marksservice.dto;

public record StudentDto(Long studentId, String studentName, String department, String email, Double marks) {
}
