package com.studenthub.monolith.marks;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MarksRepository extends JpaRepository<MarksRecord, Long> {

    List<MarksRecord> findByStudentId(Long studentId);
}
