package com.studenthub.jpa.service;

import com.studenthub.jpa.entity.Student;
import com.studenthub.jpa.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

/**
 * Service layer delegating persistence operations to StudentRepository.
 */
@Service
@Transactional
public class StudentService {

    private final StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    public Student saveStudent(Student student) {
        student.setStudentId(null);
        return studentRepository.save(student);
    }

    @Transactional(readOnly = true)
    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Optional<Student> getStudentById(Long studentId) {
        return studentRepository.findById(studentId);
    }

    public Optional<Student> updateStudent(Long studentId, Student request) {
        return studentRepository.findById(studentId).map(existing -> {
            existing.setStudentName(request.getStudentName());
            existing.setDepartment(request.getDepartment());
            existing.setEmail(request.getEmail());
            existing.setMarks(request.getMarks());
            return studentRepository.save(existing);
        });
    }

    public boolean deleteStudent(Long studentId) {
        if (!studentRepository.existsById(studentId)) {
            return false;
        }
        studentRepository.deleteById(studentId);
        return true;
    }

    @Transactional(readOnly = true)
    public List<Student> getStudentsByDepartment(String department) {
        return studentRepository.findByDepartment(department);
    }

    @Transactional(readOnly = true)
    public List<Student> getStudentsByName(String studentName) {
        return studentRepository.findByStudentNameContainingIgnoreCase(studentName);
    }

    @Transactional(readOnly = true)
    public List<Student> getStudentsWithMarksGreaterThan(Double marks) {
        return studentRepository.findByMarksGreaterThan(marks);
    }
}
