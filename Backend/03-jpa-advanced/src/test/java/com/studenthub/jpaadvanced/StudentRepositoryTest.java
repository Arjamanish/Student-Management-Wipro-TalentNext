package com.studenthub.jpaadvanced;

import com.studenthub.jpaadvanced.entity.Address;
import com.studenthub.jpaadvanced.entity.Course;
import com.studenthub.jpaadvanced.entity.Department;
import com.studenthub.jpaadvanced.entity.Student;
import com.studenthub.jpaadvanced.repository.CourseRepository;
import com.studenthub.jpaadvanced.repository.DepartmentRepository;
import com.studenthub.jpaadvanced.repository.StudentRepository;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@ActiveProfiles("test")
class StudentRepositoryTest {

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private DepartmentRepository departmentRepository;

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private EntityManager entityManager;

    private Department csDept;
    private Department itDept;
    private Course springCourse;
    private Course reactCourse;
    private Student aarav;

    @BeforeEach
    void setUp() {
        csDept = departmentRepository.save(new Department("CSE", "Computer Science"));
        itDept = departmentRepository.save(new Department("IT", "Information Technology"));

        springCourse = courseRepository.save(new Course("CS301", "Spring Boot Microservices", 4));
        reactCourse = courseRepository.save(new Course("CS302", "Modern ReactJS", 3));

        aarav = new Student("Aarav Kulkarni", "aarav.repo@studenthub.edu", 88.5,
                new Address("101 MG Road", "Pune", "Maharashtra", "411001"), csDept);
        aarav.setCourses(Set.of(springCourse, reactCourse));

        Student meera = new Student("Meera Nair", "meera.repo@studenthub.edu", 94.0,
                new Address("22 Marine Drive", "Kochi", "Kerala", "682001"), itDept);
        meera.setCourses(Set.of(reactCourse));

        Student rohan = new Student("Rohan Deshmukh", "rohan.repo@studenthub.edu", 74.0,
                new Address("45 FC Road", "Pune", "Maharashtra", "411004"), csDept);
        rohan.setCourses(Set.of(springCourse));

        studentRepository.saveAll(List.of(aarav, meera, rohan));
        entityManager.flush();
        entityManager.clear();
    }

    @Test
    void shouldPaginateSortAndFilterByDepartment() {
        Page<Student> page = studentRepository.findByDepartment_DepartmentNameIgnoreCase(
                "computer science",
                PageRequest.of(0, 1, Sort.by(Sort.Direction.DESC, "marks"))
        );

        assertThat(page.getTotalElements()).isEqualTo(2);
        assertThat(page.getContent()).hasSize(1);
        assertThat(page.getContent().get(0).getStudentName()).isEqualTo("Aarav Kulkarni");
        assertThat(page.getContent().get(0).getAddress().getCity()).isEqualTo("Pune");

        List<Student> deptStudents = studentRepository.findByDepartment_DepartmentId(itDept.getDepartmentId());
        assertThat(deptStudents).extracting(Student::getStudentName).containsExactly("Meera Nair");
    }

    @Test
    void shouldExecuteCustomJpqlQueries() {
        List<Student> top = studentRepository.findTopPerformers(85.0);
        assertThat(top).extracting(Student::getStudentName)
                .containsExactly("Meera Nair", "Aarav Kulkarni");

        List<Student> springEnrolled = studentRepository.findStudentsByCourseCode("cs301");
        assertThat(springEnrolled).extracting(Student::getStudentName)
                .containsExactlyInAnyOrder("Aarav Kulkarni", "Rohan Deshmukh");

        List<Object[]> summary = studentRepository.findDepartmentMarksSummary();
        assertThat(summary).hasSize(2);
        assertThat(summary.get(0)[0]).isEqualTo("Computer Science");
        assertThat(((Number) summary.get(0)[1]).longValue()).isEqualTo(2L);
    }

    @Test
    void shouldOrphanRemoveAddressWithoutDeletingDepartmentOrCourses() {
        Long studentId = aarav.getStudentId();
        Long addressId = aarav.getAddress().getAddressId();

        Student managed = studentRepository.findById(studentId).orElseThrow();
        studentRepository.delete(managed);
        entityManager.flush();
        entityManager.clear();

        assertThat(studentRepository.findById(studentId)).isEmpty();
        assertThat(entityManager.find(Address.class, addressId)).isNull();
        assertThat(departmentRepository.findById(csDept.getDepartmentId())).isPresent();
        assertThat(courseRepository.findById(springCourse.getCourseId())).isPresent();
    }
}
