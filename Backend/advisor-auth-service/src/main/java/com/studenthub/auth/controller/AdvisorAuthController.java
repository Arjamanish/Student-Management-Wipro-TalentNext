package com.studenthub.auth.controller;

import com.studenthub.auth.dto.AdvisorProfileDto;
import com.studenthub.auth.dto.ChangePasswordRequest;
import com.studenthub.auth.dto.LoginRequest;
import com.studenthub.auth.dto.RegisterAdvisorRequest;
import com.studenthub.auth.dto.UpdateProfileRequest;
import com.studenthub.auth.service.AdvisorAuthService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Arrays;
import java.util.Base64;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AdvisorAuthController {

    public static final String SESSION_COOKIE = "SH_ADVISOR_SESSION";
    public static final String CSRF_COOKIE = "SH_CSRF_TOKEN";
    public static final String CSRF_HEADER = "X-CSRF-TOKEN";

    private final AdvisorAuthService authService;
    private final boolean cookieSecure;
    private final List<String> allowedOrigins;
    private final SecureRandom secureRandom = new SecureRandom();

    public AdvisorAuthController(
            AdvisorAuthService authService,
            @Value("${app.auth.cookie-secure:false}") boolean cookieSecure,
            @Value("${app.auth.allowed-origins:http://localhost:5173,http://localhost:4200}") String allowedOriginsCsv) {
        this.authService = authService;
        this.cookieSecure = cookieSecure;
        this.allowedOrigins = Arrays.stream(allowedOriginsCsv.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty() && !"*".equals(s))
                .toList();
    }

    @Bean
    WebMvcConfigurer advisorCorsConfigurer() {
        String[] origins = allowedOrigins.toArray(String[]::new);
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/api/auth/**")
                        .allowedOrigins(origins)
                        .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                        .allowedHeaders("*")
                        .exposedHeaders(CSRF_HEADER)
                        .allowCredentials(true);
            }
        };
    }

    @PostMapping("/login")
    public ResponseEntity<AdvisorProfileDto> login(HttpServletRequest httpRequest,
                                                   @Valid @RequestBody LoginRequest request) {
        validateOriginIfPresent(httpRequest);
        AdvisorAuthService.AuthResult result = authService.login(request);
        return withSessionCookies(ResponseEntity.ok(), result.rawToken(), result.maxAgeSeconds())
                .body(result.profile());
    }

    @PostMapping("/register")
    public ResponseEntity<AdvisorProfileDto> register(HttpServletRequest httpRequest,
                                                      @Valid @RequestBody RegisterAdvisorRequest request) {
        validateOriginIfPresent(httpRequest);
        AdvisorAuthService.AuthResult result = authService.register(request);
        return withSessionCookies(ResponseEntity.status(HttpStatus.CREATED), result.rawToken(), result.maxAgeSeconds())
                .body(result.profile());
    }

    @GetMapping("/session")
    public ResponseEntity<?> currentSession(HttpServletRequest request) {
        String token = extractCookie(request, SESSION_COOKIE);
        return authService.validateSession(token)
                .<ResponseEntity<?>>map(profile -> {
                    String existingCsrf = extractCookie(request, CSRF_COOKIE);
                    if (existingCsrf == null || existingCsrf.isBlank()) {
                        String issuedCsrf = generateCsrfToken();
                        return ResponseEntity.ok()
                                .header(HttpHeaders.SET_COOKIE, buildCsrfCookie(issuedCsrf, 8 * 3600L).toString())
                                .header(CSRF_HEADER, issuedCsrf)
                                .body(profile);
                    }
                    return ResponseEntity.ok()
                            .header(CSRF_HEADER, existingCsrf)
                            .body(profile);
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("message", "No active advisor session.")));
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logout(HttpServletRequest request) {
        String sessionToken = extractCookie(request, SESSION_COOKIE);
        validateOriginIfPresent(request);
        if (sessionToken != null && !sessionToken.isBlank()) {
            validateCsrf(request);
        }
        authService.logout(sessionToken);
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, buildSessionCookie("", 0).toString())
                .header(HttpHeaders.SET_COOKIE, buildCsrfCookie("", 0).toString())
                .body(Map.of("message", "Signed out successfully."));
    }

    @PutMapping("/profile")
    public ResponseEntity<AdvisorProfileDto> updateProfile(HttpServletRequest request,
                                                           @Valid @RequestBody UpdateProfileRequest payload) {
        validateOriginIfPresent(request);
        validateCsrf(request);
        AdvisorProfileDto updated = authService.updateProfile(extractCookie(request, SESSION_COOKIE), payload);
        return ResponseEntity.ok(updated);
    }

    @PostMapping("/change-password")
    public ResponseEntity<Map<String, String>> changePassword(HttpServletRequest request,
                                                              @Valid @RequestBody ChangePasswordRequest payload) {
        validateOriginIfPresent(request);
        validateCsrf(request);
        AdvisorAuthService.AuthResult rotated = authService.changePassword(extractCookie(request, SESSION_COOKIE), payload);
        return withSessionCookies(ResponseEntity.ok(), rotated.rawToken(), rotated.maxAgeSeconds())
                .body(Map.of("message", "Password updated successfully. Previous sessions have been invalidated."));
    }

    @GetMapping("/admin/advisors")
    public ResponseEntity<List<AdvisorProfileDto>> listAdvisors(HttpServletRequest request) {
        return ResponseEntity.ok(authService.listAdvisors(extractCookie(request, SESSION_COOKIE)));
    }

    @PutMapping("/admin/advisors/{advisorId}/role")
    public ResponseEntity<AdvisorProfileDto> updateRole(HttpServletRequest request,
                                                        @PathVariable Long advisorId,
                                                        @RequestBody Map<String, String> payload) {
        validateOriginIfPresent(request);
        validateCsrf(request);
        AdvisorProfileDto updated = authService.updateAdvisorRole(
                extractCookie(request, SESSION_COOKIE),
                advisorId,
                payload.get("role")
        );
        return ResponseEntity.ok(updated);
    }

    private ResponseEntity.BodyBuilder withSessionCookies(ResponseEntity.BodyBuilder builder,
                                                          String sessionToken,
                                                          long maxAgeSeconds) {
        String csrfToken = generateCsrfToken();
        return builder
                .header(HttpHeaders.SET_COOKIE, buildSessionCookie(sessionToken, maxAgeSeconds).toString())
                .header(HttpHeaders.SET_COOKIE, buildCsrfCookie(csrfToken, maxAgeSeconds).toString())
                .header(CSRF_HEADER, csrfToken);
    }

    private ResponseCookie buildSessionCookie(String value, long maxAgeSeconds) {
        return ResponseCookie.from(SESSION_COOKIE, value)
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite("Lax")
                .path("/")
                .maxAge(maxAgeSeconds)
                .build();
    }

    private ResponseCookie buildCsrfCookie(String value, long maxAgeSeconds) {
        return ResponseCookie.from(CSRF_COOKIE, value)
                .httpOnly(false)
                .secure(cookieSecure)
                .sameSite("Lax")
                .path("/")
                .maxAge(maxAgeSeconds)
                .build();
    }

    private String generateCsrfToken() {
        byte[] bytes = new byte[24];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private void validateOriginIfPresent(HttpServletRequest request) {
        String origin = request.getHeader("Origin");
        if (origin != null && !origin.isBlank() && !allowedOrigins.contains(origin.trim())) {
            throw new AdvisorAuthService.ForbiddenOperationException("Untrusted request origin: " + origin);
        }
    }

    private void validateCsrf(HttpServletRequest request) {
        String sessionToken = extractCookie(request, SESSION_COOKIE);
        if (sessionToken == null || sessionToken.isBlank()) {
            throw new SecurityException("Authentication required.");
        }
        String cookieCsrf = extractCookie(request, CSRF_COOKIE);
        String headerCsrf = request.getHeader(CSRF_HEADER);
        if (cookieCsrf == null || cookieCsrf.isBlank() || headerCsrf == null || headerCsrf.isBlank()) {
            throw new AdvisorAuthService.ForbiddenOperationException("Missing CSRF protection token.");
        }
        if (!MessageDigest.isEqual(
                cookieCsrf.getBytes(StandardCharsets.UTF_8),
                headerCsrf.getBytes(StandardCharsets.UTF_8))) {
            throw new AdvisorAuthService.ForbiddenOperationException("Invalid CSRF protection token.");
        }
    }

    private String extractCookie(HttpServletRequest request, String cookieName) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) {
            return null;
        }
        for (Cookie cookie : cookies) {
            if (cookieName.equals(cookie.getName())) {
                return cookie.getValue();
            }
        }
        return null;
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handleInvalidCredentials(IllegalArgumentException ex) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", ex.getMessage()));
    }

    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<Map<String, String>> handleConflict(IllegalStateException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("message", ex.getMessage()));
    }

    @ExceptionHandler(SecurityException.class)
    public ResponseEntity<Map<String, String>> handleUnauthorized(SecurityException ex) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", ex.getMessage()));
    }

    @ExceptionHandler(AdvisorAuthService.ForbiddenOperationException.class)
    public ResponseEntity<Map<String, String>> handleForbidden(AdvisorAuthService.ForbiddenOperationException ex) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", ex.getMessage()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleValidation(MethodArgumentNotValidException ex) {
        String message = ex.getBindingResult().getFieldErrors().stream()
                .findFirst()
                .map(err -> err.getDefaultMessage())
                .orElse("Please check all required fields.");
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", message));
    }
}
