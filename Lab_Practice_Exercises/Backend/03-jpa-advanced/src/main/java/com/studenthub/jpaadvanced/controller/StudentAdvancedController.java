package com.studenthub.jpaadvanced.controller;

import com.studenthub.jpaadvanced.dto.CreateStudentRequest;
import com.studenthub.jpaadvanced.entity.Course;
import com.studenthub.jpaadvanced.entity.Department;
import com.studenthub.jpaadvanced.entity.Student;
import com.studenthub.jpaadvanced.service.StudentAdvancedService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/**
 * REST endpoints demonstrating pagination, sorting, JPA relationships, and JPQL queries.
 */
@RestController
public class StudentAdvancedController {

    private final StudentAdvancedService service;

    public StudentAdvancedController(StudentAdvancedService service) {
        this.service = service;
    }

    @GetMapping("/students")
    public ResponseEntity<Page<Student>> getStudents(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size,
            @RequestParam(defaultValue = "studentName") String sortBy,
            @RequestParam(defaultValue = "asc") String direction,
            @RequestParam(required = false) String department) {
        return ResponseEntity.ok(service.getStudentsPagedAndFiltered(page, size, sortBy, direction, department));
    }

    @GetMapping("/students/{id}")
    public ResponseEntity<Student> getStudentById(@PathVariable Long id) {
        return ResponseEntity.ok(service.getStudentById(id));
    }

    @GetMapping("/students/sorted-by-name")
    public ResponseEntity<List<Student>> getStudentsSortedByName() {
        return ResponseEntity.ok(service.getStudentsSortedByName());
    }

    @GetMapping("/students/sorted-by-marks")
    public ResponseEntity<List<Student>> getStudentsSortedByMarks() {
        return ResponseEntity.ok(service.getStudentsSortedByMarksDesc());
    }

    @GetMapping("/students/top-performers")
    public ResponseEntity<List<Student>> getTopPerformers(@RequestParam(defaultValue = "80.0") Double minMarks) {
        return ResponseEntity.ok(service.getTopPerformers(minMarks));
    }

    @GetMapping("/students/by-course/{courseCode}")
    public ResponseEntity<List<Student>> getStudentsByCourse(@PathVariable String courseCode) {
        return ResponseEntity.ok(service.getStudentsByCourseCode(courseCode));
    }

    @GetMapping("/students/department-summary")
    public ResponseEntity<List<Map<String, Object>>> getDepartmentSummary() {
        return ResponseEntity.ok(service.getDepartmentMarksSummary());
    }

    @PostMapping("/students")
    public ResponseEntity<Student> createStudent(@Valid @RequestBody CreateStudentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createStudent(request));
    }

    @PutMapping("/students/{id}")
    public ResponseEntity<Student> updateStudent(@PathVariable Long id,
                                                 @Valid @RequestBody CreateStudentRequest request) {
        return ResponseEntity.ok(service.updateStudent(id, request));
    }

    @DeleteMapping("/students/{id}")
    public ResponseEntity<Void> deleteStudent(@PathVariable Long id) {
        service.deleteStudent(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/students/{studentId}/courses/{courseId}")
    public ResponseEntity<?> enrollInCourse(@PathVariable Long studentId, @PathVariable Long courseId) {
        return service.enrollStudentInCourse(studentId, courseId)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("message", "Student or course not found")));
    }

    @PostMapping("/departments")
    public ResponseEntity<Department> createDepartment(@Valid @RequestBody Department department) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createDepartment(department));
    }

    @GetMapping("/departments")
    public ResponseEntity<List<Department>> getAllDepartments() {
        return ResponseEntity.ok(service.getAllDepartments());
    }

    @GetMapping("/departments/{id}/students")
    public ResponseEntity<List<Student>> getStudentsByDepartment(@PathVariable Long id) {
        return ResponseEntity.ok(service.getStudentsByDepartmentId(id));
    }

    @PostMapping("/courses")
    public ResponseEntity<Course> createCourse(@Valid @RequestBody Course course) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createCourse(course));
    }

    @GetMapping("/courses")
    public ResponseEntity<List<Course>> getAllCourses() {
        return ResponseEntity.ok(service.getAllCourses());
    }
}
