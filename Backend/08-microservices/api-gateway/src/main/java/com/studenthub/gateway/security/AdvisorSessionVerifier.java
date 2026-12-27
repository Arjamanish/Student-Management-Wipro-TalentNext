package com.studenthub.gateway.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.Map;

@Component
public class AdvisorSessionVerifier {

    public record VerifiedAdvisor(String email, String role, String department) {
    }

    private final WebClient webClient;
    private final String authServiceUrl;

    public AdvisorSessionVerifier(
            WebClient.Builder webClientBuilder,
            @Value("${app.auth.service-url:http://localhost:8085}") String authServiceUrl) {
        this.webClient = webClientBuilder.build();
        this.authServiceUrl = authServiceUrl;
    }

    @SuppressWarnings("unchecked")
    public Mono<VerifiedAdvisor> verifySession(String rawSessionToken) {
        if (rawSessionToken == null || rawSessionToken.isBlank()) {
            return Mono.empty();
        }
        return webClient.get()
                .uri(authServiceUrl + "/api/auth/session")
                .cookie("SH_ADVISOR_SESSION", rawSessionToken)
                .exchangeToMono(response -> {
                    if (response.statusCode() == HttpStatus.OK) {
                        return response.bodyToMono(Map.class)
                                .map(body -> new VerifiedAdvisor(
                                        String.valueOf(body.getOrDefault("email", "")),
                                        String.valueOf(body.getOrDefault("role", "ACADEMIC_ADVISOR")),
                                        String.valueOf(body.getOrDefault("department", ""))
                                ));
                    }
                    return response.releaseBody().then(Mono.empty());
                })
                .onErrorResume(ex -> Mono.empty());
    }
}
