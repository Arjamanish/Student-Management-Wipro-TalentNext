package com.studenthub.auth.repository;

import com.studenthub.auth.entity.AdvisorSession;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AdvisorSessionRepository extends JpaRepository<AdvisorSession, Long> {
    Optional<AdvisorSession> findByTokenHashAndRevokedFalse(String tokenHash);

    List<AdvisorSession> findByAdvisorIdAndRevokedFalse(Long advisorId);
}
