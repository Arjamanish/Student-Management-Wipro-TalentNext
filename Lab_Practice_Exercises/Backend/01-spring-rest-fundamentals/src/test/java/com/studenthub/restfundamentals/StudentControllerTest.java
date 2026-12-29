package com.studenthub.restfundamentals;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.studenthub.restfundamentals.model.Student;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_EACH_TEST_METHOD)
class StudentControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void shouldReturnSeededStudents() throws Exception {
        mockMvc.perform(get("/students"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(5)))
                .andExpect(jsonPath("$[0].studentId", is(101)))
                .andExpect(jsonPath("$[0].studentName", is("Aarav Kulkarni")));
    }

    @Test
    void shouldReturnStudentByIdWhenFound() throws Exception {
        mockMvc.perform(get("/students/102"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.studentName", is("Meera Nair")))
                .andExpect(jsonPath("$.department", is("Information Technology")));
    }

    @Test
    void shouldReturn404WhenStudentNotFound() throws Exception {
        mockMvc.perform(get("/students/999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message", is("Student not found with id: 999")));
    }

    @Test
    void shouldCreateUpdateAndDeleteStudent() throws Exception {
        Student newStudent = new Student(null, "Ananya Verma", "Data Science", "ananya.verma@studenthub.edu", 91.0);

        mockMvc.perform(post("/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(newStudent)))
                .andExpect(status().isCreated())
                .andExpect(header().exists("Location"))
                .andExpect(jsonPath("$.studentId", is(106)))
                .andExpect(jsonPath("$.studentName", is("Ananya Verma")));

        Student updatedStudent = new Student(null, "Ananya Verma", "AI & Data Science", "ananya.verma@studenthub.edu", 95.0);
        mockMvc.perform(put("/students/106")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updatedStudent)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.department", is("AI & Data Science")))
                .andExpect(jsonPath("$.marks", is(95.0)));

        mockMvc.perform(delete("/students/106"))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/students/106"))
                .andExpect(status().isNotFound());
    }
}
