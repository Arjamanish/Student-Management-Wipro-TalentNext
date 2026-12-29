package com.studenthub.jpa.repository;

import com.studenthub.jpa.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Spring Data JPA repository demonstrating built-in CRUD and derived query methods.
 */
@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {

    List<Student> findByDepartment(String department);

    List<Student> findByStudentNameContainingIgnoreCase(String studentName);

    List<Student> findByMarksGreaterThan(Double marks);
}
