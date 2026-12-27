package com.studenthub.jpaadvanced;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.studenthub.jpaadvanced.dto.CreateStudentRequest;
import com.studenthub.jpaadvanced.entity.Course;
import com.studenthub.jpaadvanced.entity.Department;
import com.studenthub.jpaadvanced.repository.CourseRepository;
import com.studenthub.jpaadvanced.repository.DepartmentRepository;
import com.studenthub.jpaadvanced.repository.StudentRepository;
import com.studenthub.jpaadvanced.service.StudentAdvancedService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class StudentAdvancedIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private DepartmentRepository departmentRepository;

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private StudentAdvancedService service;

    @Autowired
    private ObjectMapper objectMapper;

    private Department csDept;
    private Department itDept;
    private Course springCourse;
    private Course reactCourse;

    @BeforeEach
    void setUp() {
        studentRepository.deleteAll();
        courseRepository.deleteAll();
        departmentRepository.deleteAll();

        csDept = departmentRepository.save(new Department("CSE", "Computer Science"));
        itDept = departmentRepository.save(new Department("IT", "Information Technology"));

        springCourse = courseRepository.save(new Course("CS301", "Spring Boot Microservices", 4));
        reactCourse = courseRepository.save(new Course("CS302", "Modern ReactJS", 3));

        service.createStudent(buildRequest("Rohan Deshmukh", "rohan@studenthub.edu", 76.0, csDept.getDepartmentId(), List.of(springCourse.getCourseId())));
        service.createStudent(buildRequest("Aarav Kulkarni", "aarav@studenthub.edu", 88.5, csDept.getDepartmentId(), List.of(springCourse.getCourseId(), reactCourse.getCourseId())));
        service.createStudent(buildRequest("Meera Nair", "meera@studenthub.edu", 94.0, itDept.getDepartmentId(), List.of(reactCourse.getCourseId())));
    }

    private CreateStudentRequest buildRequest(String name, String email, double marks, Long deptId, List<Long> courseIds) {
        CreateStudentRequest req = new CreateStudentRequest();
        req.setStudentName(name);
        req.setEmail(email);
        req.setMarks(marks);
        req.setDepartmentId(deptId);
        req.setStreet("104 Campus Avenue");
        req.setCity("Pune");
        req.setState("Maharashtra");
        req.setPostalCode("411001");
        req.setCourseIds(courseIds);
        return req;
    }

    @Test
    void shouldSupportPaginationSortingAndDepartmentFilter() throws Exception {
        mockMvc.perform(get("/students")
                        .param("page", "0")
                        .param("size", "2")
                        .param("sortBy", "studentName")
                        .param("direction", "asc"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(2)))
                .andExpect(jsonPath("$.totalElements", is(3)))
                .andExpect(jsonPath("$.content[0].studentName", is("Aarav Kulkarni")));

        mockMvc.perform(get("/students")
                        .param("department", "Computer Science")
                        .param("sortBy", "marks")
                        .param("direction", "desc"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(2)))
                .andExpect(jsonPath("$.content[0].studentName", is("Aarav Kulkarni")))
                .andExpect(jsonPath("$.content[0].address.city", is("Pune")));
    }

    @Test
    void shouldSupportSortingAndCustomJpqlAndManyToManyQueries() throws Exception {
        mockMvc.perform(get("/students/sorted-by-marks"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].studentName", is("Meera Nair")))
                .andExpect(jsonPath("$[0].marks", is(94.0)));

        mockMvc.perform(get("/students/top-performers").param("minMarks", "85"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));

        mockMvc.perform(get("/students/by-course/CS301"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));

        mockMvc.perform(get("/students/department-summary"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));
    }

    @Test
    void shouldCreateStudentWithRelationshipsAndEnrollInCourse() throws Exception {
        CreateStudentRequest newStudent = buildRequest("Sneha Chatterjee", "sneha@studenthub.edu", 85.0, itDept.getDepartmentId(), List.of());

        String response = mockMvc.perform(post("/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(newStudent)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.address.city", is("Pune")))
                .andExpect(jsonPath("$.department.departmentCode", is("IT")))
                .andReturn().getResponse().getContentAsString();

        Long createdId = objectMapper.readTree(response).get("studentId").asLong();

        mockMvc.perform(post("/students/" + createdId + "/courses/" + springCourse.getCourseId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.courses", hasSize(1)))
                .andExpect(jsonPath("$.courses[0].courseCode", is("CS301")));
    }
}
