package com.studenthub.studentservice.service;

import com.studenthub.studentservice.entity.Student;
import com.studenthub.studentservice.repository.StudentRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class StudentService {

    private final StudentRepository repository;

    public StudentService(StudentRepository repository) {
        this.repository = repository;
    }

    public List<Student> findAll(String query) {
        if (query != null && !query.isBlank()) {
            return repository.findByStudentNameContainingIgnoreCaseOrDepartmentContainingIgnoreCase(query, query);
        }
        return repository.findAll();
    }

    public Optional<Student> findById(Long id) {
        return repository.findById(id);
    }

    public Student create(Student student) {
        student.setStudentId(null);
        return repository.save(student);
    }

    public Optional<Student> update(Long id, Student req) {
        return repository.findById(id).map(existing -> {
            existing.setStudentName(req.getStudentName());
            existing.setDepartment(req.getDepartment());
            existing.setEmail(req.getEmail());
            existing.setMarks(req.getMarks());
            return repository.save(existing);
        });
    }

    public boolean delete(Long id) {
        if (!repository.existsById(id)) {
            return false;
        }
        repository.deleteById(id);
        return true;
    }
}
