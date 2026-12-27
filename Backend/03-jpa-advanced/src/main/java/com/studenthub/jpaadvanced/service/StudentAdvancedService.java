package com.studenthub.jpaadvanced.service;

import com.studenthub.jpaadvanced.dto.CreateStudentRequest;
import com.studenthub.jpaadvanced.entity.Address;
import com.studenthub.jpaadvanced.entity.Course;
import com.studenthub.jpaadvanced.entity.Department;
import com.studenthub.jpaadvanced.entity.Student;
import com.studenthub.jpaadvanced.exception.ResourceNotFoundException;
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
        department.setDepartmentId(null);
        return departmentRepository.save(department);
    }

    @Transactional(readOnly = true)
    public List<Department> getAllDepartments() {
        return departmentRepository.findAll(Sort.by("departmentName"));
    }

    @Transactional(readOnly = true)
    public List<Student> getStudentsByDepartmentId(Long departmentId) {
        if (!departmentRepository.existsById(departmentId)) {
            throw new ResourceNotFoundException("Department not found with id: " + departmentId);
        }
        return studentRepository.findByDepartment_DepartmentId(departmentId);
    }

    public Course createCourse(Course course) {
        course.setCourseId(null);
        return courseRepository.save(course);
    }

    @Transactional(readOnly = true)
    public List<Course> getAllCourses() {
        return courseRepository.findAll(Sort.by("courseCode"));
    }

    @Transactional(readOnly = true)
    public Student getStudentById(Long studentId) {
        return studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + studentId));
    }

    public Student createStudent(CreateStudentRequest request) {
        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + request.getDepartmentId()));

        Address address = new Address(request.getStreet(), request.getCity(), request.getState(), request.getPostalCode());
        Student student = new Student(request.getStudentName(), request.getEmail(), request.getMarks(), address, department);

        if (request.getCourseIds() != null && !request.getCourseIds().isEmpty()) {
            student.replaceCourses(resolveCourses(request.getCourseIds()));
        }
        return studentRepository.save(student);
    }

    public Student updateStudent(Long studentId, CreateStudentRequest request) {
        Student existing = getStudentById(studentId);
        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + request.getDepartmentId()));

        existing.setStudentName(request.getStudentName());
        existing.setEmail(request.getEmail());
        existing.setMarks(request.getMarks());
        existing.setDepartment(department);

        Address address = existing.getAddress();
        if (address == null) {
            address = new Address(request.getStreet(), request.getCity(), request.getState(), request.getPostalCode());
            existing.setAddress(address);
        } else {
            address.setStreet(request.getStreet());
            address.setCity(request.getCity());
            address.setState(request.getState());
            address.setPostalCode(request.getPostalCode());
        }

        if (request.getCourseIds() != null) {
            existing.replaceCourses(resolveCourses(request.getCourseIds()));
        }
        return studentRepository.save(existing);
    }

    public void deleteStudent(Long studentId) {
        Student existing = getStudentById(studentId);
        existing.clearCourses();
        studentRepository.delete(existing);
    }

    public Optional<Student> enrollStudentInCourse(Long studentId, Long courseId) {
        Optional<Student> studentOpt = studentRepository.findById(studentId);
        Optional<Course> courseOpt = courseRepository.findById(courseId);
        if (studentOpt.isEmpty() || courseOpt.isEmpty()) {
            return Optional.empty();
        }
        Student student = studentOpt.get();
        student.addCourse(courseOpt.get());
        return Optional.of(studentRepository.save(student));
    }

    @Transactional(readOnly = true)
    public Page<Student> getStudentsPagedAndFiltered(int page, int size, String sortBy, String direction, String department) {
        if (page < 0) {
            throw new IllegalArgumentException("Page index must not be negative");
        }
        if (size < 1 || size > 100) {
            throw new IllegalArgumentException("Page size must be between 1 and 100");
        }
        Sort.Direction sortDirection = resolveSortDirection(direction);
        String sortField = resolveSortField(sortBy);
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDirection, sortField));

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
        if (minMarks != null && (minMarks < 0 || minMarks > 100)) {
            throw new IllegalArgumentException("minMarks must be between 0 and 100");
        }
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

    private Set<Course> resolveCourses(List<Long> courseIds) {
        if (courseIds.isEmpty()) {
            return new HashSet<>();
        }
        List<Course> foundCourses = courseRepository.findAllById(courseIds);
        if (foundCourses.size() != new HashSet<>(courseIds).size()) {
            throw new ResourceNotFoundException("One or more course IDs were not found");
        }
        return new HashSet<>(foundCourses);
    }

    private Sort.Direction resolveSortDirection(String direction) {
        if ("asc".equalsIgnoreCase(direction)) {
            return Sort.Direction.ASC;
        }
        if ("desc".equalsIgnoreCase(direction)) {
            return Sort.Direction.DESC;
        }
        throw new IllegalArgumentException("Invalid sort direction: '" + direction + "'. Allowed values are: asc, desc");
    }

    private String resolveSortField(String sortBy) {
        if ("studentName".equalsIgnoreCase(sortBy)) {
            return "studentName";
        }
        if ("marks".equalsIgnoreCase(sortBy)) {
            return "marks";
        }
        throw new IllegalArgumentException("Unsupported sortBy field: '" + sortBy + "'. Allowed values are: studentName, marks");
    }
}
