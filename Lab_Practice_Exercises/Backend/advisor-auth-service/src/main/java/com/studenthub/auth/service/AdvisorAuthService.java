package com.studenthub.auth.service;

import com.studenthub.auth.dto.AdvisorProfileDto;
import com.studenthub.auth.dto.ChangePasswordRequest;
import com.studenthub.auth.dto.LoginRequest;
import com.studenthub.auth.dto.RegisterAdvisorRequest;
import com.studenthub.auth.dto.UpdateProfileRequest;
import com.studenthub.auth.entity.AdvisorAccount;
import com.studenthub.auth.entity.AdvisorSession;
import com.studenthub.auth.repository.AdvisorAccountRepository;
import com.studenthub.auth.repository.AdvisorSessionRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
@Transactional
public class AdvisorAuthService {

    public static final Duration DEFAULT_SESSION_TTL = Duration.ofHours(8);
    public static final Duration REMEMBER_ME_TTL = Duration.ofDays(7);
    public static final Set<String> VALID_ROLES = Set.of("ACADEMIC_ADVISOR", "DEPARTMENT_ADVISOR", "ADMINISTRATOR");

    private final AdvisorAccountRepository accountRepository;
    private final AdvisorSessionRepository sessionRepository;
    private final PasswordEncoder passwordEncoder;
    private final SecureRandom secureRandom = new SecureRandom();

    public AdvisorAuthService(AdvisorAccountRepository accountRepository,
                              AdvisorSessionRepository sessionRepository,
                              PasswordEncoder passwordEncoder) {
        this.accountRepository = accountRepository;
        this.sessionRepository = sessionRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public record AuthResult(AdvisorProfileDto profile, String rawToken, long maxAgeSeconds) {
    }

    public AuthResult login(LoginRequest request) {
        AdvisorAccount account = accountRepository.findByEmailIgnoreCase(request.getEmail().trim())
                .orElseThrow(() -> new IllegalArgumentException("Invalid email address or password."));

        if (!account.isActive() || !passwordEncoder.matches(request.getPassword(), account.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid email address or password.");
        }

        Duration ttl = request.isRememberMe() ? REMEMBER_ME_TTL : DEFAULT_SESSION_TTL;
        return issueSession(account, ttl);
    }

    public AuthResult register(RegisterAdvisorRequest request) {
        if (request.getRole() != null && !request.getRole().isBlank()
                && !"ACADEMIC_ADVISOR".equalsIgnoreCase(request.getRole().trim())) {
            throw new ForbiddenOperationException("Self-registration cannot assign privileged advisor roles.");
        }

        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (accountRepository.findByEmailIgnoreCase(normalizedEmail).isPresent()) {
            throw new IllegalStateException("An advisor account already exists for that email address.");
        }

        AdvisorAccount created = accountRepository.save(new AdvisorAccount(
                request.getFullName().trim(),
                normalizedEmail,
                passwordEncoder.encode(request.getPassword()),
                "ACADEMIC_ADVISOR",
                request.getDepartment().trim()
        ));
        return issueSession(created, DEFAULT_SESSION_TTL);
    }

    @Transactional(readOnly = true)
    public Optional<AdvisorProfileDto> validateSession(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) {
            return Optional.empty();
        }
        String hash = hashToken(rawToken);
        Optional<AdvisorSession> sessionOpt = sessionRepository.findByTokenHashAndRevokedFalse(hash);
        if (sessionOpt.isEmpty()) {
            return Optional.empty();
        }
        AdvisorSession session = sessionOpt.get();
        if (session.getExpiresAt().isBefore(Instant.now())) {
            return Optional.empty();
        }
        return accountRepository.findById(session.getAdvisorId())
                .filter(AdvisorAccount::isActive)
                .map(account -> AdvisorProfileDto.from(account, session.getExpiresAt()));
    }

    public void logout(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) {
            return;
        }
        sessionRepository.findByTokenHashAndRevokedFalse(hashToken(rawToken))
                .ifPresent(session -> {
                    session.setRevoked(true);
                    sessionRepository.save(session);
                });
    }

    public AdvisorProfileDto updateProfile(String rawToken, UpdateProfileRequest request) {
        AdvisorSession session = requireActiveSession(rawToken);
        AdvisorAccount account = accountRepository.findById(session.getAdvisorId())
                .orElseThrow(() -> new IllegalArgumentException("Advisor account not found."));
        account.setFullName(request.getFullName().trim());
        account.setDepartment(request.getDepartment().trim());
        AdvisorAccount saved = accountRepository.save(account);
        return AdvisorProfileDto.from(saved, session.getExpiresAt());
    }

    /**
     * Verifies current password, updates BCrypt hash, revokes all prior active sessions
     * for security, and returns a fresh rotated session for the active caller.
     */
    public AuthResult changePassword(String rawToken, ChangePasswordRequest request) {
        AdvisorSession session = requireActiveSession(rawToken);
        AdvisorAccount account = accountRepository.findById(session.getAdvisorId())
                .orElseThrow(() -> new IllegalArgumentException("Advisor account not found."));
        if (!passwordEncoder.matches(request.getCurrentPassword(), account.getPasswordHash())) {
            throw new IllegalArgumentException("Current password is incorrect.");
        }
        account.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        accountRepository.save(account);

        List<AdvisorSession> activeSessions = sessionRepository.findByAdvisorIdAndRevokedFalse(account.getAdvisorId());
        for (AdvisorSession s : activeSessions) {
            s.setRevoked(true);
        }
        sessionRepository.saveAll(activeSessions);

        return issueSession(account, DEFAULT_SESSION_TTL);
    }

    @Transactional(readOnly = true)
    public List<AdvisorProfileDto> listAdvisors(String rawToken) {
        AdvisorAccount actor = requireAdminAccount(rawToken);
        if (actor == null) {
            throw new SecurityException("Authentication required.");
        }
        return accountRepository.findAll().stream()
                .map(account -> AdvisorProfileDto.from(account, null))
                .toList();
    }

    public AdvisorProfileDto updateAdvisorRole(String rawToken, Long targetAdvisorId, String requestedRole) {
        requireAdminAccount(rawToken);
        String normalizedRole = requestedRole == null ? "" : requestedRole.trim().toUpperCase();
        if (!VALID_ROLES.contains(normalizedRole)) {
            throw new IllegalArgumentException("Unsupported advisor role: " + requestedRole);
        }
        AdvisorAccount target = accountRepository.findById(targetAdvisorId)
                .orElseThrow(() -> new IllegalArgumentException("Advisor account not found."));
        target.setRole(normalizedRole);
        AdvisorAccount saved = accountRepository.save(target);
        return AdvisorProfileDto.from(saved, null);
    }

    private AdvisorAccount requireAdminAccount(String rawToken) {
        AdvisorSession session = requireActiveSession(rawToken);
        AdvisorAccount account = accountRepository.findById(session.getAdvisorId())
                .filter(AdvisorAccount::isActive)
                .orElseThrow(() -> new SecurityException("Advisor account inactive or unavailable."));
        if (!"ADMINISTRATOR".equals(account.getRole())) {
            throw new ForbiddenOperationException("Administrator privileges are required for this action.");
        }
        return account;
    }

    private AdvisorSession requireActiveSession(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) {
            throw new SecurityException("Authentication required.");
        }
        AdvisorSession session = sessionRepository.findByTokenHashAndRevokedFalse(hashToken(rawToken))
                .orElseThrow(() -> new SecurityException("Session has expired or been signed out."));
        if (session.getExpiresAt().isBefore(Instant.now())) {
            throw new SecurityException("Session has expired.");
        }
        return session;
    }

    private AuthResult issueSession(AdvisorAccount account, Duration ttl) {
        byte[] bytes = new byte[32];
        secureRandom.nextBytes(bytes);
        String rawToken = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        Instant now = Instant.now();
        Instant expiresAt = now.plus(ttl);

        sessionRepository.save(new AdvisorSession(hashToken(rawToken), account.getAdvisorId(), now, expiresAt));
        return new AuthResult(AdvisorProfileDto.from(account, expiresAt), rawToken, ttl.toSeconds());
    }

    public static String hashToken(String rawToken) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hashed = digest.digest(rawToken.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hashed);
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 unavailable", ex);
        }
    }

    public static class ForbiddenOperationException extends RuntimeException {
        public ForbiddenOperationException(String message) {
            super(message);
        }
    }
}
