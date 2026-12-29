package com.studenthub.validation.service;

import com.studenthub.validation.entity.Student;
import com.studenthub.validation.exception.DuplicateStudentException;
import com.studenthub.validation.exception.InvalidMarksException;
import com.studenthub.validation.exception.StudentNotFoundException;
import com.studenthub.validation.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class StudentValidationService {

    private final StudentRepository studentRepository;

    public StudentValidationService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    @Transactional(readOnly = true)
    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Student getStudentById(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new StudentNotFoundException("Student not found with id: " + id));
    }

    public Student createStudent(Student student) {
        if (studentRepository.findByEmailIgnoreCase(student.getEmail()).isPresent()) {
            throw new DuplicateStudentException("Student already exists with email: " + student.getEmail());
        }
        validateMarksRange(student.getMarks());
        student.setStudentId(null);
        return studentRepository.save(student);
    }

    public Student updateStudent(Long id, Student updated) {
        validateMarksRange(updated.getMarks());
        Student existing = getStudentById(id);
        studentRepository.findByEmailIgnoreCase(updated.getEmail())
                .filter(other -> !other.getStudentId().equals(id))
                .ifPresent(other -> {
                    throw new DuplicateStudentException("Student already exists with email: " + updated.getEmail());
                });
        existing.setStudentName(updated.getStudentName());
        existing.setDepartment(updated.getDepartment());
        existing.setEmail(updated.getEmail());
        existing.setMarks(updated.getMarks());
        return studentRepository.save(existing);
    }

    public Student updateStudentMarks(Long id, Integer marks) {
        validateMarksRange(marks);
        Student existing = getStudentById(id);
        existing.setMarks(marks);
        return studentRepository.save(existing);
    }

    public void deleteStudent(Long id) {
        Student existing = getStudentById(id);
        studentRepository.delete(existing);
    }

    private void validateMarksRange(Integer marks) {
        if (marks == null || marks < 0 || marks > 100) {
            throw new InvalidMarksException("Marks must be between 0 and 100, got: " + marks);
        }
    }
}
