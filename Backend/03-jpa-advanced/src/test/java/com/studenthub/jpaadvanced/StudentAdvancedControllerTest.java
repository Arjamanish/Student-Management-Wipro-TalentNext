package com.studenthub.jpaadvanced;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.studenthub.jpaadvanced.controller.StudentAdvancedController;
import com.studenthub.jpaadvanced.dto.CreateStudentRequest;
import com.studenthub.jpaadvanced.entity.Address;
import com.studenthub.jpaadvanced.entity.Department;
import com.studenthub.jpaadvanced.entity.Student;
import com.studenthub.jpaadvanced.exception.GlobalExceptionHandler;
import com.studenthub.jpaadvanced.exception.ResourceNotFoundException;
import com.studenthub.jpaadvanced.service.StudentAdvancedService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.is;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(StudentAdvancedController.class)
@Import(GlobalExceptionHandler.class)
class StudentAdvancedControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private StudentAdvancedService service;

    @Test
    void shouldReturnStudentByIdOr404WhenMissing() throws Exception {
        Department dept = new Department("CSE", "Computer Science");
        Student student = new Student("Aarav Kulkarni", "aarav@studenthub.edu", 88.5,
                new Address("104 Campus Ave", "Pune", "MH", "411001"), dept);
        student.setStudentId(1L);

        when(service.getStudentById(1L)).thenReturn(student);
        when(service.getStudentById(999L)).thenThrow(new ResourceNotFoundException("Student not found with id: 999"));

        mockMvc.perform(get("/students/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.studentName", is("Aarav Kulkarni")))
                .andExpect(jsonPath("$.department.departmentCode", is("CSE")));

        mockMvc.perform(get("/students/999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message", is("Student not found with id: 999")));
    }

    @Test
    void shouldReturn400WhenCreateStudentValidationFails() throws Exception {
        CreateStudentRequest invalid = new CreateStudentRequest();
        invalid.setStudentName("");
        invalid.setEmail("bad-email");
        invalid.setMarks(120.0);

        mockMvc.perform(post("/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalid)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error", is("Bad Request")))
                .andExpect(jsonPath("$.validationErrors.studentName", is("Student name cannot be blank")))
                .andExpect(jsonPath("$.validationErrors.email", is("Email must be valid")))
                .andExpect(jsonPath("$.validationErrors.marks", is("Marks must not exceed 100")));
    }

    @Test
    void shouldReturn400WhenInvalidPagingParameterProvided() throws Exception {
        when(service.getStudentsPagedAndFiltered(-1, 5, "studentName", "asc", null))
                .thenThrow(new IllegalArgumentException("Page index must not be negative"));

        mockMvc.perform(get("/students").param("page", "-1"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", is("Page index must not be negative")));

        when(service.getStudentsPagedAndFiltered(0, 5, "invalid", "asc", null))
                .thenThrow(new IllegalArgumentException("Unsupported sortBy field: 'invalid'. Allowed values are: studentName, marks"));

        mockMvc.perform(get("/students").param("sortBy", "invalid"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", is("Unsupported sortBy field: 'invalid'. Allowed values are: studentName, marks")));

        when(service.getStudentsPagedAndFiltered(0, 5, "studentName", "sideways", null))
                .thenThrow(new IllegalArgumentException("Invalid sort direction: 'sideways'. Allowed values are: asc, desc"));

        mockMvc.perform(get("/students").param("direction", "sideways"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", is("Invalid sort direction: 'sideways'. Allowed values are: asc, desc")));
    }
}
