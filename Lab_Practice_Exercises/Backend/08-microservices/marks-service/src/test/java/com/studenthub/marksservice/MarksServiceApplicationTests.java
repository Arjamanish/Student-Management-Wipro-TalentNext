package com.studenthub.marksservice;

import com.studenthub.marksservice.client.CourseClient;
import com.studenthub.marksservice.client.StudentClient;
import com.studenthub.marksservice.dto.CourseDto;
import com.studenthub.marksservice.dto.StudentDto;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = "eureka.client.enabled=false")
@AutoConfigureMockMvc
class MarksServiceApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private StudentClient studentClient;

    @MockitoBean
    private CourseClient courseClient;

    @Test
    void shouldAggregateStudentAndCourseViaFeignClients() throws Exception {
        when(studentClient.getStudentById(1L))
                .thenReturn(new StudentDto(1L, "Aarav Kulkarni", "Computer Science", "aarav@studenthub.edu", 88.5));
        when(courseClient.getCourseById(1L))
                .thenReturn(new CourseDto(1L, "CS301", "Spring Boot & Microservices", 4, "Computer Science"));
        when(courseClient.getCourseById(2L))
                .thenReturn(new CourseDto(2L, "CS302", "Modern ReactJS Development", 3, "Computer Science"));

        mockMvc.perform(get("/api/marks/student/1/details"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].student.studentName", is("Aarav Kulkarni")))
                .andExpect(jsonPath("$[0].course.courseCode", is("CS301")));
    }
}
