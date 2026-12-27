package com.studenthub.monolith.student;

import com.studenthub.monolith.department.DepartmentService;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Student Module depends on DepartmentService inside the same monolith process.
 */
@Service
public class StudentService {

    private final StudentRepository repository;
    private final DepartmentService departmentService;

    public StudentService(StudentRepository repository, DepartmentService departmentService) {
        this.repository = repository;
        this.departmentService = departmentService;
    }

    public Student register(Student student) {
        departmentService.findById(student.getDepartmentId());
        return repository.save(student);
    }

    public List<Student> findAll() {
        return repository.findAll();
    }

    public Student findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Student not found: " + id));
    }
}
