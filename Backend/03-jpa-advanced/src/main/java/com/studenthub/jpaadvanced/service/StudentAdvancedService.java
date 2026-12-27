package com.studenthub.jpaadvanced.service;

import com.studenthub.jpaadvanced.dto.CreateStudentRequest;
import com.studenthub.jpaadvanced.entity.Address;
import com.studenthub.jpaadvanced.entity.Course;
import com.studenthub.jpaadvanced.entity.Department;
import com.studenthub.jpaadvanced.entity.Student;
import com.studenthub.jpaadvanced.repository.CourseRepository;
import com.studenthub.jpaadvanced.repository.DepartmentRepository;
import com.studenthub.jpaadvanced.repository.StudentRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

@Service
@Transactional
public class StudentAdvancedService {

    private final StudentRepository studentRepository;
    private final DepartmentRepository departmentRepository;
    private final CourseRepository courseRepository;

    public StudentAdvancedService(StudentRepository studentRepository,
                                  DepartmentRepository departmentRepository,
                                  CourseRepository courseRepository) {
        this.studentRepository = studentRepository;
        this.departmentRepository = departmentRepository;
        this.courseRepository = courseRepository;
    }

    public Department createDepartment(Department department) {
        return departmentRepository.save(department);
    }

    @Transactional(readOnly = true)
    public List<Department> getAllDepartments() {
        return departmentRepository.findAll(Sort.by("departmentName"));
    }

    public Course createCourse(Course course) {
        return courseRepository.save(course);
    }

    @Transactional(readOnly = true)
    public List<Course> getAllCourses() {
        return courseRepository.findAll(Sort.by("courseCode"));
    }

    public Student createStudent(CreateStudentRequest request) {
        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new IllegalArgumentException("Department not found: " + request.getDepartmentId()));

        Address address = new Address(request.getStreet(), request.getCity(), request.getState(), request.getPostalCode());
        Student student = new Student(request.getStudentName(), request.getEmail(), request.getMarks(), address, department);

        if (request.getCourseIds() != null && !request.getCourseIds().isEmpty()) {
            Set<Course> courses = new HashSet<>(courseRepository.findAllById(request.getCourseIds()));
            student.setCourses(courses);
        }
        return studentRepository.save(student);
    }

    public Optional<Student> enrollStudentInCourse(Long studentId, Long courseId) {
        Optional<Student> studentOpt = studentRepository.findById(studentId);
        Optional<Course> courseOpt = courseRepository.findById(courseId);
        if (studentOpt.isEmpty() || courseOpt.isEmpty()) {
            return Optional.empty();
        }
        Student student = studentOpt.get();
        student.getCourses().add(courseOpt.get());
        return Optional.of(studentRepository.save(student));
    }

    @Transactional(readOnly = true)
    public Page<Student> getStudentsPagedAndFiltered(int page, int size, String sortBy, String direction, String department) {
        Sort.Direction sortDirection = "desc".equalsIgnoreCase(direction) ? Sort.Direction.DESC : Sort.Direction.ASC;
        String safeSortField = "marks".equalsIgnoreCase(sortBy) ? "marks" : "studentName";
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDirection, safeSortField));

        if (department != null && !department.isBlank()) {
            return studentRepository.findByDepartment_DepartmentNameIgnoreCase(department, pageable);
        }
        return studentRepository.findAll(pageable);
    }

    @Transactional(readOnly = true)
    public List<Student> getStudentsSortedByName() {
        return studentRepository.findAll(Sort.by(Sort.Direction.ASC, "studentName"));
    }

    @Transactional(readOnly = true)
    public List<Student> getStudentsSortedByMarksDesc() {
        return studentRepository.findAll(Sort.by(Sort.Direction.DESC, "marks"));
    }

    @Transactional(readOnly = true)
    public List<Student> getTopPerformers(Double minMarks) {
        return studentRepository.findTopPerformers(minMarks);
    }

    @Transactional(readOnly = true)
    public List<Student> getStudentsByCourseCode(String courseCode) {
        return studentRepository.findStudentsByCourseCode(courseCode);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getDepartmentMarksSummary() {
        return studentRepository.findDepartmentMarksSummary().stream().map(row -> {
            Map<String, Object> summary = new LinkedHashMap<>();
            summary.put("department", row[0]);
            summary.put("studentCount", row[1]);
            summary.put("averageMarks", row[2]);
            return summary;
        }).toList();
    }
}
