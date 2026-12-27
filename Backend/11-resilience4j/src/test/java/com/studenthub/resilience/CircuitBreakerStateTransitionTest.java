package com.studenthub.resilience;

import com.sun.net.httpserver.HttpServer;
import com.studenthub.resilience.service.CourseResilientService;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
        "resilience4j.circuitbreaker.instances.courseServiceBreaker.waitDurationInOpenState=500ms",
        "resilience4j.circuitbreaker.instances.courseServiceBreaker.slidingWindowSize=4",
        "resilience4j.circuitbreaker.instances.courseServiceBreaker.minimumNumberOfCalls=4",
        "resilience4j.circuitbreaker.instances.courseServiceBreaker.failureRateThreshold=50",
        "resilience4j.circuitbreaker.instances.courseServiceBreaker.permittedNumberOfCallsInHalfOpenState=2",
        "resilience4j.circuitbreaker.instances.courseServiceBreaker.automaticTransitionFromOpenToHalfOpenEnabled=true"
})
@AutoConfigureMockMvc
class CircuitBreakerStateTransitionTest {

    private static HttpServer mockCourseServer;

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private CircuitBreakerRegistry circuitBreakerRegistry;

    @BeforeAll
    static void startMockCourseServer() throws IOException {
        mockCourseServer = HttpServer.create(new InetSocketAddress(0), 0);
        mockCourseServer.createContext("/api/courses/1", exchange -> {
            byte[] response = "{\"courseId\":1,\"courseCode\":\"CS301\",\"courseTitle\":\"Spring Boot & Microservices\"}"
                    .getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            exchange.sendResponseHeaders(200, response.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(response);
            }
        });
        mockCourseServer.start();
    }

    @AfterAll
    static void stopMockCourseServer() {
        if (mockCourseServer != null) {
            mockCourseServer.stop(0);
        }
    }

    @DynamicPropertySource
    static void registerProperties(DynamicPropertyRegistry registry) {
        registry.add("course.service.url", () -> "http://localhost:" + mockCourseServer.getAddress().getPort());
    }

    @Test
    void shouldTransitionThroughClosedOpenHalfOpenAndRecoverToClosed() throws Exception {
        CircuitBreaker breaker = circuitBreakerRegistry.circuitBreaker(CourseResilientService.BREAKER_NAME);
        breaker.reset();
        assertThat(breaker.getState()).isEqualTo(CircuitBreaker.State.CLOSED);

        // 1. Trigger 4 failures -> CLOSED to OPEN
        for (int i = 0; i < 4; i++) {
            mockMvc.perform(get("/api/resilience/courses/1").param("simulateFailure", "true"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.source", is("RESILIENCE4J-FALLBACK")));
        }
        assertThat(breaker.getState()).isEqualTo(CircuitBreaker.State.OPEN);

        // 2. Wait past waitDurationInOpenState -> OPEN to HALF_OPEN
        Thread.sleep(700);
        assertThat(breaker.getState()).isEqualTo(CircuitBreaker.State.HALF_OPEN);

        // 3. Send 2 healthy requests -> HALF_OPEN to CLOSED
        for (int i = 0; i < 2; i++) {
            mockMvc.perform(get("/api/resilience/courses/1").param("simulateFailure", "false"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.source", is("COURSE-SERVICE-LIVE")))
                    .andExpect(jsonPath("$.courseCode", is("CS301")));
        }
        assertThat(breaker.getState()).isEqualTo(CircuitBreaker.State.CLOSED);
    }
}
