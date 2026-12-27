package com.studenthub.jpaadvanced;

import com.studenthub.jpaadvanced.dto.CreateStudentRequest;
import com.studenthub.jpaadvanced.entity.Address;
import com.studenthub.jpaadvanced.entity.Course;
import com.studenthub.jpaadvanced.entity.Department;
import com.studenthub.jpaadvanced.entity.Student;
import com.studenthub.jpaadvanced.exception.ResourceNotFoundException;
import com.studenthub.jpaadvanced.repository.CourseRepository;
import com.studenthub.jpaadvanced.repository.DepartmentRepository;
import com.studenthub.jpaadvanced.repository.StudentRepository;
import com.studenthub.jpaadvanced.service.StudentAdvancedService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StudentAdvancedServiceTest {

    @Mock
    private StudentRepository studentRepository;

    @Mock
    private DepartmentRepository departmentRepository;

    @Mock
    private CourseRepository courseRepository;

    @InjectMocks
    private StudentAdvancedService service;

    @Test
    void shouldCreateStudentWithDepartmentAddressAndCourses() {
        Department dept = new Department("CSE", "Computer Science");
        dept.setDepartmentId(1L);
        Course course = new Course("CS301", "Spring Boot", 4);
        course.setCourseId(10L);

        CreateStudentRequest req = buildRequest(1L, List.of(10L));

        when(departmentRepository.findById(1L)).thenReturn(Optional.of(dept));
        when(courseRepository.findAllById(List.of(10L))).thenReturn(List.of(course));
        when(studentRepository.save(any(Student.class))).thenAnswer(inv -> {
            Student s = inv.getArgument(0);
            s.setStudentId(100L);
            return s;
        });

        Student created = service.createStudent(req);

        assertThat(created.getStudentId()).isEqualTo(100L);
        assertThat(created.getAddress().getCity()).isEqualTo("Pune");
        assertThat(created.getDepartment().getDepartmentCode()).isEqualTo("CSE");
        assertThat(created.getCourses()).containsExactly(course);
        assertThat(course.getEnrolledStudents()).containsExactly(created);
        verify(studentRepository).save(any(Student.class));
    }

    @Test
    void shouldThrowWhenDepartmentOrCourseMissingOnCreate() {
        when(departmentRepository.findById(99L)).thenReturn(Optional.empty());
        CreateStudentRequest missingDept = buildRequest(99L, List.of());

        assertThatThrownBy(() -> service.createStudent(missingDept))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Department not found");

        Department dept = new Department("CSE", "Computer Science");
        dept.setDepartmentId(1L);
        when(departmentRepository.findById(1L)).thenReturn(Optional.of(dept));
        when(courseRepository.findAllById(List.of(77L))).thenReturn(List.of());
        CreateStudentRequest missingCourse = buildRequest(1L, List.of(77L));

        assertThatThrownBy(() -> service.createStudent(missingCourse))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("course IDs");
    }

    @Test
    void shouldUpdateAndDeleteExistingStudent() {
        Department dept = new Department("IT", "Information Technology");
        dept.setDepartmentId(2L);
        Student existing = new Student("Old Name", "old@studenthub.edu", 70.0,
                new Address("Old St", "Pune", "MH", "411001"), dept);
        existing.setStudentId(5L);

        when(studentRepository.findById(5L)).thenReturn(Optional.of(existing));
        when(departmentRepository.findById(2L)).thenReturn(Optional.of(dept));
        when(studentRepository.save(any(Student.class))).thenAnswer(inv -> inv.getArgument(0));

        CreateStudentRequest updateReq = buildRequest(2L, List.of());
        updateReq.setStudentName("Updated Name");
        updateReq.setMarks(91.0);
        updateReq.setCity("Bengaluru");

        Student updated = service.updateStudent(5L, updateReq);
        assertThat(updated.getStudentName()).isEqualTo("Updated Name");
        assertThat(updated.getAddress().getCity()).isEqualTo("Bengaluru");

        service.deleteStudent(5L);
        verify(studentRepository).delete(existing);
    }

    @Test
    void shouldValidatePagingAndMarksParameters() {
        assertThatThrownBy(() -> service.getStudentsPagedAndFiltered(-1, 5, "studentName", "asc", null))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("negative");

        assertThatThrownBy(() -> service.getStudentsPagedAndFiltered(0, 0, "studentName", "asc", null))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("between 1 and 100");

        assertThatThrownBy(() -> service.getStudentsPagedAndFiltered(0, 5, "email", "asc", null))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("Unsupported sortBy field");

        assertThatThrownBy(() -> service.getStudentsPagedAndFiltered(0, 5, "studentName", "up", null))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("Invalid sort direction");

        assertThatThrownBy(() -> service.getTopPerformers(105.0))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("between 0 and 100");

        Page<Student> emptyPage = new PageImpl<>(List.of());
        when(studentRepository.findByDepartment_DepartmentNameIgnoreCase(eq("CSE"), any(Pageable.class)))
                .thenReturn(emptyPage);
        assertThat(service.getStudentsPagedAndFiltered(0, 5, "marks", "desc", "CSE")).isEmpty();
    }

    @Test
    void shouldMapDepartmentSummaryAndHandleEnrollMissing() {
        when(studentRepository.findDepartmentMarksSummary())
                .thenReturn(List.<Object[]>of(new Object[]{"Computer Science", 2L, 86.5}));

        List<Map<String, Object>> summary = service.getDepartmentMarksSummary();
        assertThat(summary).hasSize(1);
        assertThat(summary.get(0).get("department")).isEqualTo("Computer Science");
        assertThat(summary.get(0).get("studentCount")).isEqualTo(2L);
        assertThat(summary.get(0).get("averageMarks")).isEqualTo(86.5);

        when(studentRepository.findById(404L)).thenReturn(Optional.empty());
        assertThat(service.enrollStudentInCourse(404L, 1L)).isEmpty();
    }

    @Test
    void shouldKeepManyToManyConsistentAcrossPreserveReplaceClearAndDelete() {
        Department dept = new Department("CSE", "Computer Science");
        dept.setDepartmentId(1L);
        Course c1 = new Course("CS301", "Spring Boot", 4);
        c1.setCourseId(10L);
        Course c2 = new Course("CS302", "Modern ReactJS", 3);
        c2.setCourseId(20L);

        Student existing = new Student("Aarav Kulkarni", "aarav@studenthub.edu", 88.5,
                new Address("104 Campus Avenue", "Pune", "MH", "411001"), dept);
        existing.setStudentId(1L);
        existing.addCourse(c1);

        when(studentRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(departmentRepository.findById(1L)).thenReturn(Optional.of(dept));
        when(courseRepository.findAllById(List.of(20L))).thenReturn(List.of(c2));
        when(studentRepository.save(any(Student.class))).thenAnswer(inv -> inv.getArgument(0));

        // 1. null courseIds preserves existing associations
        CreateStudentRequest preserveReq = buildRequest(1L, null);
        Student preserved = service.updateStudent(1L, preserveReq);
        assertThat(preserved.getCourses()).containsExactly(c1);
        assertThat(c1.getEnrolledStudents()).containsExactly(existing);

        // 2. populated courseIds replaces associations cleanly on both sides
        CreateStudentRequest replaceReq = buildRequest(1L, List.of(20L));
        Student replaced = service.updateStudent(1L, replaceReq);
        assertThat(replaced.getCourses()).containsExactly(c2);
        assertThat(c1.getEnrolledStudents()).isEmpty();
        assertThat(c2.getEnrolledStudents()).containsExactly(existing);

        // 3. empty list clears associations on both sides
        CreateStudentRequest clearReq = buildRequest(1L, List.of());
        Student cleared = service.updateStudent(1L, clearReq);
        assertThat(cleared.getCourses()).isEmpty();
        assertThat(c2.getEnrolledStudents()).isEmpty();

        // 4. enroll adds on both sides, deleteStudent clears inverse references
        when(courseRepository.findById(10L)).thenReturn(Optional.of(c1));
        service.enrollStudentInCourse(1L, 10L);
        assertThat(c1.getEnrolledStudents()).containsExactly(existing);

        service.deleteStudent(1L);
        assertThat(existing.getCourses()).isEmpty();
        assertThat(c1.getEnrolledStudents()).isEmpty();
        verify(studentRepository).delete(existing);
    }

    private CreateStudentRequest buildRequest(Long deptId, List<Long> courseIds) {
        CreateStudentRequest req = new CreateStudentRequest();
        req.setStudentName("Aarav Kulkarni");
        req.setEmail("aarav@studenthub.edu");
        req.setMarks(88.5);
        req.setDepartmentId(deptId);
        req.setStreet("104 Campus Avenue");
        req.setCity("Pune");
        req.setState("Maharashtra");
        req.setPostalCode("411001");
        req.setCourseIds(courseIds);
        return req;
    }
}
