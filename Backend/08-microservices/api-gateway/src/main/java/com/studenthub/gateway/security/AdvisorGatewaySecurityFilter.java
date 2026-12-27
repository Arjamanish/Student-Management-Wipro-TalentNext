package com.studenthub.gateway.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.http.HttpCookie;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.List;
import java.util.Set;

@Component
public class AdvisorGatewaySecurityFilter implements GlobalFilter, Ordered {

    public static final String SESSION_COOKIE = "SH_ADVISOR_SESSION";
    public static final String CSRF_COOKIE = "SH_CSRF_TOKEN";
    public static final String CSRF_HEADER = "X-CSRF-TOKEN";
    private static final Set<String> ADMIN_OR_DEPT_ROLES = Set.of("DEPARTMENT_ADVISOR", "ADMINISTRATOR");

    private final AdvisorSessionVerifier sessionVerifier;
    private final List<String> allowedOrigins;
    private final boolean enforceMutations;
    private final boolean protectPrivateReads;

    public AdvisorGatewaySecurityFilter(
            AdvisorSessionVerifier sessionVerifier,
            @Value("${app.auth.allowed-origins:http://localhost:5173,http://localhost:4200,http://127.0.0.1:5173,http://127.0.0.1:4200}") String allowedOriginsCsv,
            @Value("${app.auth.enforce-mutations:true}") boolean enforceMutations,
            @Value("${app.auth.protect-private-reads:false}") boolean protectPrivateReads) {
        this.sessionVerifier = sessionVerifier;
        this.allowedOrigins = Arrays.stream(allowedOriginsCsv.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty() && !"*".equals(s))
                .toList();
        this.enforceMutations = enforceMutations;
        this.protectPrivateReads = protectPrivateReads;
    }

    @Override
    public int getOrder() {
        return -50;
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        if (!enforceMutations) {
            return chain.filter(exchange);
        }

        ServerHttpRequest request = exchange.getRequest();
        HttpMethod method = request.getMethod();
        String path = request.getURI().getPath();

        if (method == null || !isProtectedAcademicPath(path)) {
            return chain.filter(exchange);
        }

        if (HttpMethod.OPTIONS.equals(method) || HttpMethod.HEAD.equals(method)) {
            return chain.filter(exchange);
        }

        if (HttpMethod.GET.equals(method)) {
            if (!protectPrivateReads || !isPrivateReadPath(path)) {
                return chain.filter(exchange);
            }
            HttpCookie readSession = request.getCookies().getFirst(SESSION_COOKIE);
            if (readSession == null || readSession.getValue().isBlank()) {
                return reject(exchange, HttpStatus.UNAUTHORIZED,
                        "Advisor sign-in is required to view individual student records or transcripts.");
            }
            return sessionVerifier.verifySession(readSession.getValue())
                    .switchIfEmpty(Mono.defer(() -> rejectEmpty(exchange)))
                    .flatMap(advisor -> {
                        ServerHttpRequest enriched = request.mutate()
                                .header("X-Advisor-Email", advisor.email())
                                .header("X-Advisor-Role", advisor.role())
                                .build();
                        return chain.filter(exchange.mutate().request(enriched).build());
                    });
        }

        String origin = request.getHeaders().getFirst("Origin");
        if (origin != null && !origin.isBlank() && !allowedOrigins.contains(origin.trim())) {
            return reject(exchange, HttpStatus.FORBIDDEN, "Untrusted request origin.");
        }

        HttpCookie sessionCookie = request.getCookies().getFirst(SESSION_COOKIE);
        if (sessionCookie == null || sessionCookie.getValue().isBlank()) {
            return reject(exchange, HttpStatus.UNAUTHORIZED,
                    "Advisor sign-in is required before creating, updating, or deleting academic records.");
        }

        HttpCookie csrfCookie = request.getCookies().getFirst(CSRF_COOKIE);
        String csrfHeader = request.getHeaders().getFirst(CSRF_HEADER);
        if (csrfCookie == null || csrfCookie.getValue().isBlank()
                || csrfHeader == null || csrfHeader.isBlank()
                || !MessageDigest.isEqual(
                        csrfCookie.getValue().getBytes(StandardCharsets.UTF_8),
                        csrfHeader.getBytes(StandardCharsets.UTF_8))) {
            return reject(exchange, HttpStatus.FORBIDDEN, "Missing or invalid CSRF protection token.");
        }

        return sessionVerifier.verifySession(sessionCookie.getValue())
                .switchIfEmpty(Mono.defer(() -> rejectEmpty(exchange)))
                .flatMap(advisor -> {
                    if (HttpMethod.DELETE.equals(method) && path.startsWith("/api/courses")
                            && !ADMIN_OR_DEPT_ROLES.contains(advisor.role())) {
                        return reject(exchange, HttpStatus.FORBIDDEN,
                                "Department Advisor or Administrator privileges are required to remove courses.");
                    }
                    ServerHttpRequest enriched = request.mutate()
                            .header("X-Advisor-Email", advisor.email())
                            .header("X-Advisor-Role", advisor.role())
                            .build();
                    return chain.filter(exchange.mutate().request(enriched).build());
                });
    }

    private boolean isProtectedAcademicPath(String path) {
        return path.startsWith("/api/students")
                || path.startsWith("/api/courses")
                || path.startsWith("/api/marks");
    }

    private boolean isPrivateReadPath(String path) {
        return path.matches("^/api/students/\\d+$")
                || path.startsWith("/api/marks/student/");
    }

    private Mono<AdvisorSessionVerifier.VerifiedAdvisor> rejectEmpty(ServerWebExchange exchange) {
        return reject(exchange, HttpStatus.UNAUTHORIZED,
                "Your advisor session is invalid or expired. Please sign in via Advisors Login.")
                .then(Mono.empty());
    }

    private Mono<Void> reject(ServerWebExchange exchange, HttpStatus status, String message) {
        exchange.getResponse().setStatusCode(status);
        exchange.getResponse().getHeaders().setContentType(MediaType.APPLICATION_JSON);
        String escaped = message.replace("\"", "\\\"");
        byte[] bytes = ("{\"message\":\"" + escaped + "\"}").getBytes(StandardCharsets.UTF_8);
        DataBuffer buffer = exchange.getResponse().bufferFactory().wrap(bytes);
        return exchange.getResponse().writeWith(Mono.just(buffer));
    }
}
