package com.studenthub.jpa;

import com.studenthub.jpa.entity.Student;
import com.studenthub.jpa.repository.StudentRepository;
import com.studenthub.jpa.service.StudentService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StudentServiceTest {

    @Mock
    private StudentRepository studentRepository;

    @InjectMocks
    private StudentService studentService;

    @Test
    void shouldSaveAndReturnStudent() {
        Student input = new Student(99L, "Aarav Kulkarni", "Computer Science", "aarav@studenthub.edu", 88.5);
        Student saved = new Student(1L, "Aarav Kulkarni", "Computer Science", "aarav@studenthub.edu", 88.5);

        when(studentRepository.save(any(Student.class))).thenReturn(saved);

        Student result = studentService.saveStudent(input);
        assertThat(result.getStudentId()).isEqualTo(1L);
        verify(studentRepository).save(any(Student.class));
    }

    @Test
    void shouldReturnEmptyWhenStudentMissingOnUpdate() {
        when(studentRepository.findById(404L)).thenReturn(Optional.empty());

        Optional<Student> result = studentService.updateStudent(404L, new Student());
        assertThat(result).isEmpty();
    }

    @Test
    void shouldDelegateDerivedQueries() {
        when(studentRepository.findByDepartment("Computer Science")).thenReturn(List.of());
        assertThat(studentService.getStudentsByDepartment("Computer Science")).isEmpty();
        verify(studentRepository).findByDepartment("Computer Science");
    }
}
