package com.studenthub.marksservice.dto;

public record EnrichedMarksDto(
        Long marksId,
        StudentDto student,
        CourseDto course,
        Double score
) {
}
