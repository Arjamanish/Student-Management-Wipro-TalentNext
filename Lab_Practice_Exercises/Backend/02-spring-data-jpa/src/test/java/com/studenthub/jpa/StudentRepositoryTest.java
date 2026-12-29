package com.studenthub.jpa;

import com.studenthub.jpa.entity.Student;
import com.studenthub.jpa.repository.StudentRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@ActiveProfiles("test")
class StudentRepositoryTest {

    @Autowired
    private StudentRepository studentRepository;

    @Test
    void shouldSaveAndQueryStudentsUsingDerivedMethods() {
        studentRepository.save(new Student(null, "Aarav Kulkarni", "Computer Science", "aarav@studenthub.edu", 88.5));
        studentRepository.save(new Student(null, "Meera Nair", "Information Technology", "meera@studenthub.edu", 92.0));
        studentRepository.save(new Student(null, "Rohan Deshmukh", "Computer Science", "rohan@studenthub.edu", 74.0));

        assertThat(studentRepository.findAll()).hasSize(3);

        List<Student> csStudents = studentRepository.findByDepartment("Computer Science");
        assertThat(csStudents).hasSize(2);

        List<Student> partialUpper = studentRepository.findByStudentNameContainingIgnoreCase("Aarav");
        assertThat(partialUpper).hasSize(1);
        assertThat(partialUpper.get(0).getStudentName()).isEqualTo("Aarav Kulkarni");

        List<Student> partialLower = studentRepository.findByStudentNameContainingIgnoreCase("aarav");
        assertThat(partialLower).hasSize(1);
        assertThat(partialLower.get(0).getStudentName()).isEqualTo("Aarav Kulkarni");
        assertThat(partialLower.get(0).getEmail()).isEqualTo("aarav@studenthub.edu");

        List<Student> nonExistent = studentRepository.findByStudentNameContainingIgnoreCase("NonExistentStudent");
        assertThat(nonExistent).isEmpty();

        List<Student> highScorers = studentRepository.findByMarksGreaterThan(80.0);
        assertThat(highScorers).extracting(Student::getStudentName)
                .containsExactlyInAnyOrder("Aarav Kulkarni", "Meera Nair");
    }
}
