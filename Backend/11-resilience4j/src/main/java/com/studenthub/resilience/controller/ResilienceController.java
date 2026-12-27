package com.studenthub.resilience.controller;

import com.studenthub.resilience.dto.CourseLookupResponse;
import com.studenthub.resilience.service.CourseResilientService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/resilience")
public class ResilienceController {

    private final CourseResilientService service;

    public ResilienceController(CourseResilientService service) {
        this.service = service;
    }

    @GetMapping("/courses/{courseId}")
    public ResponseEntity<CourseLookupResponse> getCourseWithCircuitBreaker(
            @PathVariable Long courseId,
            @RequestParam(defaultValue = "false") boolean simulateFailure) {
        return ResponseEntity.ok(service.fetchCourseById(courseId, simulateFailure));
    }

    @GetMapping("/circuit-state")
    public ResponseEntity<Map<String, String>> getCircuitState() {
        return ResponseEntity.ok(Map.of(
                "circuitBreaker", CourseResilientService.BREAKER_NAME,
                "state", service.getCurrentCircuitState()
        ));
    }
}
