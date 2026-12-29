package com.studenthub.resilience.dto;

public record CourseLookupResponse(
        Long courseId,
        String courseCode,
        String courseTitle,
        String source,
        String circuitState,
        String message
) {
}
