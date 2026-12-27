package com.studenthub.jpa;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.studenthub.jpa.entity.Student;
import com.studenthub.jpa.repository.StudentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class StudentControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private ObjectMapper objectMapper;

    private Long savedId;

    @BeforeEach
    void setUp() {
        studentRepository.deleteAll();
        Student aarav = studentRepository.save(
                new Student(null, "Aarav Kulkarni", "Computer Science", "aarav.kulkarni@studenthub.edu", 88.5));
        studentRepository.save(
                new Student(null, "Meera Nair", "Information Technology", "meera.nair@studenthub.edu", 92.0));
        savedId = aarav.getStudentId();
    }

    @Test
    void shouldPerformCrudAndDerivedQueryEndpoints() throws Exception {
        mockMvc.perform(get("/students"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));

        mockMvc.perform(get("/students/" + savedId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.studentName", is("Aarav Kulkarni")));

        mockMvc.perform(get("/students/department/Information Technology"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].studentName", is("Meera Nair")));

        mockMvc.perform(get("/students/search").param("name", "Aarav"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].studentName", is("Aarav Kulkarni")))
                .andExpect(jsonPath("$[0].email", is("aarav.kulkarni@studenthub.edu")));

        mockMvc.perform(get("/students/search").param("name", "aarav"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].studentName", is("Aarav Kulkarni")));

        mockMvc.perform(get("/students/search").param("name", "NonExistent"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));

        Student invalidStudent = new Student(null, "   ", "Computer Science", "blank@studenthub.edu", 75.0);
        mockMvc.perform(post("/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalidStudent)))
                .andExpect(status().isBadRequest());

        mockMvc.perform(get("/students/top").param("minMarks", "90"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].studentName", is("Meera Nair")));

        Student created = new Student(null, "Sneha Chatterjee", "Computer Science", "sneha@studenthub.edu", 84.5);
        mockMvc.perform(post("/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(created)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.studentName", is("Sneha Chatterjee")));

        Student updatePayload = new Student(null, "Aarav Kulkarni", "AI & Data Science", "aarav.kulkarni@studenthub.edu", 94.0);
        mockMvc.perform(put("/students/" + savedId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updatePayload)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.department", is("AI & Data Science")))
                .andExpect(jsonPath("$.marks", is(94.0)));

        mockMvc.perform(delete("/students/" + savedId))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/students/" + savedId))
                .andExpect(status().isNotFound());
    }
}
