package com.studenthub.kafka.marks;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface MarksOnboardingRepository extends JpaRepository<MarksOnboardingRecord, Long> {

    Optional<MarksOnboardingRecord> findByStudentId(Long studentId);
}
