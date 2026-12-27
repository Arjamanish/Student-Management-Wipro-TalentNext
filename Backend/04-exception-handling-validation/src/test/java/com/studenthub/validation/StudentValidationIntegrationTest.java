package com.studenthub.validation;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.studenthub.validation.entity.Student;
import com.studenthub.validation.repository.StudentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class StudentValidationIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private ObjectMapper objectMapper;

    private Long existingId;

    @BeforeEach
    void setUp() {
        studentRepository.deleteAll();
        Student saved = studentRepository.save(
                new Student(null, "Aarav Kulkarni", "Computer Science", "aarav@studenthub.edu", 88));
        existingId = saved.getStudentId();
    }

    @Test
    void shouldRejectInvalidBeanValidationPayload() throws Exception {
        Student invalid = new Student(null, "", "Computer Science", "not-an-email", 120);

        mockMvc.perform(post("/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalid)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.validationErrors.studentName", is("Student name cannot be empty")))
                .andExpect(jsonPath("$.validationErrors.email", is("Email must be valid")))
                .andExpect(jsonPath("$.validationErrors.marks", is("Marks must not exceed 100")));
    }

    @Test
    void shouldReturn404WhenStudentNotFound() throws Exception {
        mockMvc.perform(get("/students/999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message", is("Student not found with id: 999")));
    }

    @Test
    void shouldReturn409OnDuplicateEmail() throws Exception {
        Student duplicate = new Student(null, "Another Name", "IT", "aarav@studenthub.edu", 75);

        mockMvc.perform(post("/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(duplicate)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message", containsString("already exists")));
    }

    @Test
    void shouldReturn400OnInvalidMarksException() throws Exception {
        mockMvc.perform(patch("/students/" + existingId + "/marks").param("marks", "-5"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("between 0 and 100")));
    }

    @Test
    void shouldUpdateValidStudentViaPut() throws Exception {
        Student updated = new Student(null, "Aarav Kulkarni", "AI & Data Science", "aarav@studenthub.edu", 95);

        mockMvc.perform(put("/students/" + existingId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updated)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.department", is("AI & Data Science")))
                .andExpect(jsonPath("$.marks", is(95)));
    }
}
