package com.studenthub.studentservice.repository;

import com.studenthub.studentservice.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {

    List<Student> findByStudentNameContainingIgnoreCaseOrDepartmentContainingIgnoreCase(String name, String department);
}
