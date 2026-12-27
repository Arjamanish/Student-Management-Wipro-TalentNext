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
import static org.mockito.Mockito.never;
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
        assertThat(input.getStudentId()).isNull();
        verify(studentRepository).save(any(Student.class));
    }

    @Test
    void shouldReturnAllAndById() {
        Student aarav = new Student(1L, "Aarav Kulkarni", "Computer Science", "aarav@studenthub.edu", 88.5);
        when(studentRepository.findAll()).thenReturn(List.of(aarav));
        when(studentRepository.findById(1L)).thenReturn(Optional.of(aarav));

        assertThat(studentService.getAllStudents()).hasSize(1);
        assertThat(studentService.getStudentById(1L)).isPresent();
        verify(studentRepository).findAll();
        verify(studentRepository).findById(1L);
    }

    @Test
    void shouldReturnEmptyWhenStudentMissingOnUpdate() {
        when(studentRepository.findById(404L)).thenReturn(Optional.empty());

        Optional<Student> result = studentService.updateStudent(404L, new Student());
        assertThat(result).isEmpty();
    }

    @Test
    void shouldDeleteOnlyWhenStudentExists() {
        when(studentRepository.existsById(1L)).thenReturn(true);
        when(studentRepository.existsById(999L)).thenReturn(false);

        assertThat(studentService.deleteStudent(1L)).isTrue();
        assertThat(studentService.deleteStudent(999L)).isFalse();

        verify(studentRepository).deleteById(1L);
        verify(studentRepository, never()).deleteById(999L);
    }

    @Test
    void shouldDelegateDerivedQueriesIncludingPartialCaseInsensitiveNameSearch() {
        Student aarav = new Student(1L, "Aarav Kulkarni", "Computer Science", "aarav@studenthub.edu", 88.5);

        when(studentRepository.findByDepartment("Computer Science")).thenReturn(List.of(aarav));
        when(studentRepository.findByStudentNameContainingIgnoreCase("aarav")).thenReturn(List.of(aarav));
        when(studentRepository.findByMarksGreaterThan(80.0)).thenReturn(List.of(aarav));

        assertThat(studentService.getStudentsByDepartment("Computer Science")).hasSize(1);
        assertThat(studentService.getStudentsByName("aarav")).hasSize(1);
        assertThat(studentService.getStudentsWithMarksGreaterThan(80.0)).hasSize(1);

        verify(studentRepository).findByDepartment("Computer Science");
        verify(studentRepository).findByStudentNameContainingIgnoreCase("aarav");
        verify(studentRepository).findByMarksGreaterThan(80.0);
    }
}
