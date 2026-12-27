package com.studenthub.restfundamentals.service;

import com.studenthub.restfundamentals.model.Student;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

/**
 * In-memory service managing StudentHub records for Module 1.
 */
@Service
public class StudentService {

    private final Map<Long, Student> studentStore = new ConcurrentHashMap<>();
    private final AtomicLong idSequence = new AtomicLong(100);

    public StudentService() {
        seedSampleStudents();
    }

    private void seedSampleStudents() {
        createStudent(new Student(null, "Aarav Kulkarni", "Computer Science", "aarav.kulkarni@studenthub.edu", 88.5));
        createStudent(new Student(null, "Meera Nair", "Information Technology", "meera.nair@studenthub.edu", 92.0));
        createStudent(new Student(null, "Rohan Deshmukh", "Electronics", "rohan.deshmukh@studenthub.edu", 76.0));
        createStudent(new Student(null, "Sneha Chatterjee", "Computer Science", "sneha.chatterjee@studenthub.edu", 84.5));
        createStudent(new Student(null, "Vikram Iyer", "Mechanical", "vikram.iyer@studenthub.edu", 71.5));
    }

    public List<Student> getAllStudents() {
        List<Student> students = new ArrayList<>(studentStore.values());
        students.sort(Comparator.comparing(Student::getStudentId));
        return students;
    }

    public Optional<Student> getStudentById(Long studentId) {
        return Optional.ofNullable(studentStore.get(studentId));
    }

    public Student createStudent(Student request) {
        long newId = idSequence.incrementAndGet();
        Student student = new Student(
                newId,
                request.getStudentName(),
                request.getDepartment(),
                request.getEmail(),
                request.getMarks()
        );
        studentStore.put(newId, student);
        return student;
    }

    public Optional<Student> updateStudent(Long studentId, Student request) {
        Student existing = studentStore.get(studentId);
        if (existing == null) {
            return Optional.empty();
        }
        existing.setStudentName(request.getStudentName());
        existing.setDepartment(request.getDepartment());
        existing.setEmail(request.getEmail());
        existing.setMarks(request.getMarks());
        return Optional.of(existing);
    }

    public boolean deleteStudent(Long studentId) {
        return studentStore.remove(studentId) != null;
    }
}
