package com.studenthub.monolith;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.studenthub.monolith.course.Course;
import com.studenthub.monolith.department.Department;
import com.studenthub.monolith.marks.MarksRecord;
import com.studenthub.monolith.student.Student;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class MonolithIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void shouldCoordinateDepartmentStudentCourseAndMarksModules() throws Exception {
        String deptJson = mockMvc.perform(post("/api/monolith/departments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new Department("CSE", "Computer Science"))))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        Long deptId = objectMapper.readTree(deptJson).get("departmentId").asLong();

        String studentJson = mockMvc.perform(post("/api/monolith/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new Student("Aarav Kulkarni", "aarav.monolith@studenthub.edu", deptId))))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        Long studentId = objectMapper.readTree(studentJson).get("studentId").asLong();

        String courseJson = mockMvc.perform(post("/api/monolith/courses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new Course("CS401", "Distributed Systems", 4))))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        Long courseId = objectMapper.readTree(courseJson).get("courseId").asLong();

        mockMvc.perform(post("/api/monolith/marks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new MarksRecord(studentId, courseId, 93))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.score", is(93)));

        mockMvc.perform(get("/api/monolith/marks/student/" + studentId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].score", is(93)));
    }
}
