package com.studenthub.auth.repository;

import com.studenthub.auth.entity.AdvisorAccount;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AdvisorAccountRepository extends JpaRepository<AdvisorAccount, Long> {
    Optional<AdvisorAccount> findByEmailIgnoreCase(String email);
}
