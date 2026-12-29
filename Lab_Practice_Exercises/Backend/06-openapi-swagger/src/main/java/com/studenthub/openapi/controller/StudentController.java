package com.studenthub.openapi.controller;

import com.studenthub.openapi.model.Student;
import com.studenthub.openapi.service.StudentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/students")
@Tag(name = "Student Management", description = "CRUD operations for StudentHub student records")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @Operation(summary = "List all students", description = "Retrieves all StudentHub records sorted by studentId")
    @ApiResponse(responseCode = "200", description = "Successfully retrieved student list")
    @GetMapping
    public ResponseEntity<List<Student>> getAllStudents() {
        return ResponseEntity.ok(studentService.findAll());
    }

    @Operation(summary = "Get student by ID", description = "Fetches a single student record using its numeric identifier")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Student found",
                    content = @Content(schema = @Schema(implementation = Student.class))),
            @ApiResponse(responseCode = "404", description = "Student not found")
    })
    @GetMapping("/{id}")
    public ResponseEntity<?> getStudentById(
            @Parameter(description = "Numeric ID of the student", example = "101")
            @PathVariable Long id) {
        return studentService.findById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("message", "Student not found with id: " + id)));
    }

    @Operation(summary = "Register a new student", description = "Creates a new student record with Bean Validation")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Student created successfully"),
            @ApiResponse(responseCode = "400", description = "Invalid input payload")
    })
    @PostMapping
    public ResponseEntity<Student> createStudent(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(
                    description = "Student payload to create",
                    required = true,
                    content = @Content(examples = @ExampleObject(
                            name = "New Student",
                            value = "{\"studentName\":\"Ananya Verma\",\"department\":\"Data Science\",\"email\":\"ananya.verma@studenthub.edu\",\"marks\":91.0}"
                    ))
            )
            @Valid @RequestBody Student student) {
        return ResponseEntity.status(HttpStatus.CREATED).body(studentService.create(student));
    }

    @Operation(summary = "Update an existing student", description = "Replaces student fields for the specified ID")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Student updated successfully"),
            @ApiResponse(responseCode = "404", description = "Student not found")
    })
    @PutMapping("/{id}")
    public ResponseEntity<?> updateStudent(
            @Parameter(description = "Student ID to update", example = "101") @PathVariable Long id,
            @Valid @RequestBody Student student) {
        return studentService.update(id, student)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("message", "Student not found with id: " + id)));
    }

    @Operation(summary = "Delete a student", description = "Deletes a student record by ID")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Student deleted successfully"),
            @ApiResponse(responseCode = "404", description = "Student not found")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteStudent(
            @Parameter(description = "Student ID to delete", example = "101") @PathVariable Long id) {
        if (!studentService.delete(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Student not found with id: " + id));
        }
        return ResponseEntity.noContent().build();
    }
}
