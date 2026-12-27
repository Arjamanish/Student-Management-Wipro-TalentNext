package com.studenthub.gateway;

import com.studenthub.gateway.security.AdvisorGatewaySecurityFilter;
import com.studenthub.gateway.security.AdvisorSessionVerifier;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.reactive.AutoConfigureWebTestClient;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.route.RouteDefinition;
import org.springframework.cloud.gateway.route.RouteDefinitionLocator;
import org.springframework.http.HttpCookie;
import org.springframework.http.MediaType;
import org.springframework.mock.http.server.reactive.MockServerHttpRequest;
import org.springframework.mock.web.server.MockServerWebExchange;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.reactive.server.WebTestClient;
import reactor.core.publisher.Mono;

import java.util.List;
import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@SpringBootTest(
        webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = "eureka.client.enabled=false"
)
@AutoConfigureWebTestClient
class ApiGatewayApplicationTests {

    @Autowired
    private RouteDefinitionLocator routeDefinitionLocator;

    @Autowired
    private WebTestClient webTestClient;

    @Autowired
    private AdvisorGatewaySecurityFilter securityFilter;

    @MockitoBean
    private AdvisorSessionVerifier sessionVerifier;

    @Test
    void shouldConfigureGatewayRoutesForAllMicroservices() {
        List<RouteDefinition> routes = routeDefinitionLocator.getRouteDefinitions().collectList().block();
        assertThat(routes).extracting(RouteDefinition::getId)
                .contains("student-service-route", "course-service-route", "marks-service-route");
    }

    @Test
    void shouldRejectUnauthenticatedMutationOnStudentApiWith401() {
        webTestClient.post()
                .uri("/api/students")
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue("{\"studentName\":\"Test\",\"department\":\"CS\",\"email\":\"t@studenthub.edu\",\"marks\":85}")
                .exchange()
                .expectStatus().isUnauthorized()
                .expectBody()
                .jsonPath("$.message").value(msg -> assertThat(msg.toString()).contains("Advisor sign-in"));
    }

    @Test
    void shouldRejectInvalidOrRevokedSessionCookieWith401() {
        when(sessionVerifier.verifySession("revoked-token")).thenReturn(Mono.empty());

        webTestClient.post()
                .uri("/api/students")
                .cookie(AdvisorGatewaySecurityFilter.SESSION_COOKIE, "revoked-token")
                .cookie(AdvisorGatewaySecurityFilter.CSRF_COOKIE, "csrf-123")
                .header(AdvisorGatewaySecurityFilter.CSRF_HEADER, "csrf-123")
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue("{}")
                .exchange()
                .expectStatus().isUnauthorized();
    }

    @Test
    void shouldRejectMissingCsrfOrUntrustedOriginWith403() {
        webTestClient.post()
                .uri("/api/students")
                .cookie(AdvisorGatewaySecurityFilter.SESSION_COOKIE, "valid-token")
                .cookie(AdvisorGatewaySecurityFilter.CSRF_COOKIE, "csrf-123")
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue("{}")
                .exchange()
                .expectStatus().isForbidden();

        webTestClient.post()
                .uri("/api/students")
                .cookie(AdvisorGatewaySecurityFilter.SESSION_COOKIE, "valid-token")
                .cookie(AdvisorGatewaySecurityFilter.CSRF_COOKIE, "csrf-123")
                .header(AdvisorGatewaySecurityFilter.CSRF_HEADER, "csrf-123")
                .header("Origin", "https://malicious.example")
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue("{}")
                .exchange()
                .expectStatus().isForbidden();
    }

    @Test
    void shouldRequireDepartmentAdvisorOrAdminRoleToDeleteCourses() {
        when(sessionVerifier.verifySession("advisor-token"))
                .thenReturn(Mono.just(new AdvisorSessionVerifier.VerifiedAdvisor(
                        "advisor@studenthub.edu", "ACADEMIC_ADVISOR", "Computer Science")));

        webTestClient.delete()
                .uri("/api/courses/1")
                .cookie(AdvisorGatewaySecurityFilter.SESSION_COOKIE, "advisor-token")
                .cookie(AdvisorGatewaySecurityFilter.CSRF_COOKIE, "csrf-123")
                .header(AdvisorGatewaySecurityFilter.CSRF_HEADER, "csrf-123")
                .exchange()
                .expectStatus().isForbidden();
    }

    @Test
    void shouldAllowPublicReadsAndForwardVerifiedAdvisorMutationsWithIdentityHeaders() {
        MockServerWebExchange getExchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/students").build());
        GatewayFilterChain passChain = Mockito.mock(GatewayFilterChain.class);
        when(passChain.filter(any())).thenReturn(Mono.empty());

        securityFilter.filter(getExchange, passChain).block();
        Mockito.verify(passChain, Mockito.times(1)).filter(getExchange);

        when(sessionVerifier.verifySession("admin-token"))
                .thenReturn(Mono.just(new AdvisorSessionVerifier.VerifiedAdvisor(
                        "admin@studenthub.edu", "ADMINISTRATOR", "Academic Administration")));

        MockServerWebExchange deleteCourseExchange = MockServerWebExchange.from(
                MockServerHttpRequest.delete("/api/courses/1")
                        .cookie(new HttpCookie(AdvisorGatewaySecurityFilter.SESSION_COOKIE, "admin-token"))
                        .cookie(new HttpCookie(AdvisorGatewaySecurityFilter.CSRF_COOKIE, "csrf-abc"))
                        .header(AdvisorGatewaySecurityFilter.CSRF_HEADER, "csrf-abc")
                        .header("Origin", "http://localhost:4200")
                        .build());

        AtomicReference<String> forwardedEmail = new AtomicReference<>();
        AtomicReference<String> forwardedRole = new AtomicReference<>();
        GatewayFilterChain captureChain = ex -> {
            forwardedEmail.set(ex.getRequest().getHeaders().getFirst("X-Advisor-Email"));
            forwardedRole.set(ex.getRequest().getHeaders().getFirst("X-Advisor-Role"));
            return Mono.empty();
        };

        securityFilter.filter(deleteCourseExchange, captureChain).block();
        assertThat(forwardedEmail.get()).isEqualTo("admin@studenthub.edu");
        assertThat(forwardedRole.get()).isEqualTo("ADMINISTRATOR");
    }

    @Test
    void shouldProtectPrivateIndividualReadsWhenEnabledWhileLeavingCourseCatalogOpen() {
        AdvisorGatewaySecurityFilter strictFilter = new AdvisorGatewaySecurityFilter(
                sessionVerifier,
                "http://localhost:5173,http://localhost:4200",
                true,
                true
        );

        GatewayFilterChain passChain = Mockito.mock(GatewayFilterChain.class);
        when(passChain.filter(any())).thenReturn(Mono.empty());

        MockServerWebExchange coursesGet = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/courses").build());
        strictFilter.filter(coursesGet, passChain).block();
        Mockito.verify(passChain, Mockito.times(1)).filter(coursesGet);

        MockServerWebExchange transcriptGet = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/marks/student/1/details").build());
        strictFilter.filter(transcriptGet, passChain).block();
        assertThat(transcriptGet.getResponse().getStatusCode().value()).isEqualTo(401);

        MockServerWebExchange studentByIdGet = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/students/1").build());
        strictFilter.filter(studentByIdGet, passChain).block();
        assertThat(studentByIdGet.getResponse().getStatusCode().value()).isEqualTo(401);
    }
}
