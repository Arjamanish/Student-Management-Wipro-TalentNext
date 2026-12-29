package com.studenthub.resilience.service;

import com.studenthub.resilience.dto.CourseLookupResponse;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.Map;

/**
 * Calls the Course Service protected by Resilience4J circuit breaker and fallback.
 */
@Service
public class CourseResilientService {

    public static final String BREAKER_NAME = "courseServiceBreaker";

    private final RestClient restClient;
    private final CircuitBreakerRegistry circuitBreakerRegistry;

    public CourseResilientService(RestClient.Builder builder,
                                  CircuitBreakerRegistry circuitBreakerRegistry,
                                  @Value("${course.service.url}") String courseServiceUrl) {
        this.restClient = builder.baseUrl(courseServiceUrl).build();
        this.circuitBreakerRegistry = circuitBreakerRegistry;
    }

    @io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker(name = BREAKER_NAME, fallbackMethod = "courseFallback")
    public CourseLookupResponse fetchCourseById(Long courseId, boolean simulateFailure) {
        if (simulateFailure) {
            throw new IllegalStateException("Simulated Course Service outage for courseId=" + courseId);
        }

        @SuppressWarnings("unchecked")
        Map<String, Object> body = restClient.get()
                .uri("/api/courses/{id}", courseId)
                .retrieve()
                .body(Map.class);

        String state = getCurrentCircuitState();
        String code = body != null ? String.valueOf(body.getOrDefault("courseCode", "UNKNOWN")) : "UNKNOWN";
        String title = body != null ? String.valueOf(body.getOrDefault("courseTitle", "Course")) : "Course";

        return new CourseLookupResponse(courseId, code, title, "COURSE-SERVICE-LIVE", state,
                "Course details retrieved from live Course Service");
    }

    public CourseLookupResponse courseFallback(Long courseId, boolean simulateFailure, Throwable cause) {
        String state = getCurrentCircuitState();
        return new CourseLookupResponse(
                courseId,
                "FALLBACK-" + courseId,
                "Cached StudentHub Foundation Course",
                "RESILIENCE4J-FALLBACK",
                state,
                "Fallback triggered because Course Service is unavailable: " + cause.getMessage()
        );
    }

    public String getCurrentCircuitState() {
        CircuitBreaker breaker = circuitBreakerRegistry.circuitBreaker(BREAKER_NAME);
        return breaker.getState().name();
    }
}
