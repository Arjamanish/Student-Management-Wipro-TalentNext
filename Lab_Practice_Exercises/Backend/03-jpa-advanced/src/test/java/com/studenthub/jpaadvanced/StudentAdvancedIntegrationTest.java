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

import static org.hamcrest.Matchers.containsString;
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
    private Long aaravId;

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
        aaravId = service.createStudent(buildRequest("Aarav Kulkarni", "aarav@studenthub.edu", 88.5, csDept.getDepartmentId(), List.of(springCourse.getCourseId(), reactCourse.getCourseId()))).getStudentId();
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
    void shouldSupportSortingCustomJpqlAndDepartmentOneToMany() throws Exception {
        mockMvc.perform(get("/students/sorted-by-name"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].studentName", is("Aarav Kulkarni")));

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

        mockMvc.perform(get("/departments/" + csDept.getDepartmentId() + "/students"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));

        mockMvc.perform(get("/departments"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));

        mockMvc.perform(get("/courses"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));
    }

    @Test
    void shouldCreateUpdateEnrollAndDeleteStudentWithRelationships() throws Exception {
        CreateStudentRequest newStudent = buildRequest("Sneha Chatterjee", "sneha@studenthub.edu", 85.0, itDept.getDepartmentId(), List.of());

        String response = mockMvc.perform(post("/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(newStudent)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.address.city", is("Pune")))
                .andExpect(jsonPath("$.department.departmentCode", is("IT")))
                .andReturn().getResponse().getContentAsString();

        Long createdId = objectMapper.readTree(response).get("studentId").asLong();

        mockMvc.perform(get("/students/" + createdId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.studentName", is("Sneha Chatterjee")));

        mockMvc.perform(post("/students/" + createdId + "/courses/" + springCourse.getCourseId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.courses", hasSize(1)))
                .andExpect(jsonPath("$.courses[0].courseCode", is("CS301")));

        CreateStudentRequest updateReq = buildRequest("Sneha Chatterjee", "sneha@studenthub.edu", 93.0, csDept.getDepartmentId(), List.of(reactCourse.getCourseId()));
        updateReq.setCity("Mumbai");

        mockMvc.perform(put("/students/" + createdId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.marks", is(93.0)))
                .andExpect(jsonPath("$.address.city", is("Mumbai")))
                .andExpect(jsonPath("$.department.departmentCode", is("CSE")))
                .andExpect(jsonPath("$.courses", hasSize(1)))
                .andExpect(jsonPath("$.courses[0].courseCode", is("CS302")));

        // null courseIds preserves existing associations
        CreateStudentRequest preserveCoursesReq = buildRequest("Sneha Chatterjee", "sneha@studenthub.edu", 94.0, csDept.getDepartmentId(), null);
        mockMvc.perform(put("/students/" + createdId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(preserveCoursesReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.marks", is(94.0)))
                .andExpect(jsonPath("$.courses", hasSize(1)))
                .andExpect(jsonPath("$.courses[0].courseCode", is("CS302")));

        // empty courseIds clears all course associations
        CreateStudentRequest clearCoursesReq = buildRequest("Sneha Chatterjee", "sneha@studenthub.edu", 95.0, csDept.getDepartmentId(), List.of());
        mockMvc.perform(put("/students/" + createdId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(clearCoursesReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.courses", hasSize(0)));

        mockMvc.perform(delete("/students/" + createdId))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/students/" + createdId))
                .andExpect(status().isNotFound());
    }

    @Test
    void shouldReturnProperErrorCodesForMissingResourcesValidationAndDuplicateEmail() throws Exception {
        mockMvc.perform(get("/students/9999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message", containsString("9999")));

        mockMvc.perform(get("/departments/9999/students"))
                .andExpect(status().isNotFound());

        mockMvc.perform(post("/students/" + aaravId + "/courses/9999"))
                .andExpect(status().isNotFound());

        CreateStudentRequest invalid = buildRequest("", "invalid-email", 105.0, csDept.getDepartmentId(), List.of());
        mockMvc.perform(post("/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalid)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.validationErrors.email", is("Email must be valid")));

        CreateStudentRequest missingDept = buildRequest("Kavya Sharma", "kavya@studenthub.edu", 89.0, 9999L, List.of());
        mockMvc.perform(post("/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(missingDept)))
                .andExpect(status().isNotFound());

        CreateStudentRequest duplicateEmail = buildRequest("Duplicate Student", "aarav@studenthub.edu", 80.0, itDept.getDepartmentId(), List.of());
        mockMvc.perform(post("/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(duplicateEmail)))
                .andExpect(status().isConflict());

        mockMvc.perform(get("/students").param("sortBy", "unknown"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("Unsupported sortBy field")));

        mockMvc.perform(get("/students").param("direction", "sideways"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("Invalid sort direction")));
    }
}
