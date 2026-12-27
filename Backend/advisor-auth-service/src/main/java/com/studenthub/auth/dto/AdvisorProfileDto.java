package com.studenthub.auth.dto;

import com.studenthub.auth.entity.AdvisorAccount;

import java.time.Instant;

public record AdvisorProfileDto(
        Long advisorId,
        String fullName,
        String email,
        String role,
        String department,
        Instant sessionExpiresAt
) {
    public static AdvisorProfileDto from(AdvisorAccount account, Instant expiresAt) {
        return new AdvisorProfileDto(
                account.getAdvisorId(),
                account.getFullName(),
                account.getEmail(),
                account.getRole(),
                account.getDepartment(),
                expiresAt
        );
    }
}
