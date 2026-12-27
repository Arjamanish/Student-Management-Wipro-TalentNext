package com.studenthub.testing;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.studenthub.testing.entity.Student;
import com.studenthub.testing.repository.StudentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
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
class StudentControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private ObjectMapper objectMapper;

    private Long seededId;

    @BeforeEach
    void setUp() {
        studentRepository.deleteAll();
        Student saved = studentRepository.save(
                new Student(null, "Aarav Kulkarni", "Computer Science", "aarav@studenthub.edu", 88));
        seededId = saved.getStudentId();
    }

    @Test
    void shouldPerformFullCrudFlowViaMockMvc() throws Exception {
        mockMvc.perform(get("/students"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));

        Student created = new Student(null, "Sneha Chatterjee", "IT", "sneha@studenthub.edu", 90);
        String body = mockMvc.perform(post("/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(created)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.studentName", is("Sneha Chatterjee")))
                .andReturn().getResponse().getContentAsString();

        Long newId = objectMapper.readTree(body).get("studentId").asLong();

        Student updated = new Student(null, "Sneha Chatterjee", "Data Science", "sneha@studenthub.edu", 95);
        mockMvc.perform(put("/students/" + newId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updated)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.marks", is(95)));

        mockMvc.perform(delete("/students/" + seededId))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/students/" + seededId))
                .andExpect(status().isNotFound());
    }
}
