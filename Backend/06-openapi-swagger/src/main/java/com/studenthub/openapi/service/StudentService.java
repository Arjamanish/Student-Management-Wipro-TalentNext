package com.studenthub.openapi.service;

import com.studenthub.openapi.model.Student;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@Service
public class StudentService {

    private final Map<Long, Student> store = new ConcurrentHashMap<>();
    private final AtomicLong seq = new AtomicLong(100);

    public StudentService() {
        create(new Student(null, "Aarav Kulkarni", "Computer Science", "aarav.kulkarni@studenthub.edu", 88.5));
        create(new Student(null, "Meera Nair", "Information Technology", "meera.nair@studenthub.edu", 92.0));
        create(new Student(null, "Rohan Deshmukh", "Electronics", "rohan.deshmukh@studenthub.edu", 76.0));
    }

    public List<Student> findAll() {
        List<Student> list = new ArrayList<>(store.values());
        list.sort(Comparator.comparing(Student::getStudentId));
        return list;
    }

    public Optional<Student> findById(Long id) {
        return Optional.ofNullable(store.get(id));
    }

    public Student create(Student req) {
        long id = seq.incrementAndGet();
        Student s = new Student(id, req.getStudentName(), req.getDepartment(), req.getEmail(), req.getMarks());
        store.put(id, s);
        return s;
    }

    public Optional<Student> update(Long id, Student req) {
        Student existing = store.get(id);
        if (existing == null) {
            return Optional.empty();
        }
        existing.setStudentName(req.getStudentName());
        existing.setDepartment(req.getDepartment());
        existing.setEmail(req.getEmail());
        existing.setMarks(req.getMarks());
        return Optional.of(existing);
    }

    public boolean delete(Long id) {
        return store.remove(id) != null;
    }
}
