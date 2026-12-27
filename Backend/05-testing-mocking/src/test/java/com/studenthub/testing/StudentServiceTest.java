package com.studenthub.testing;

import com.studenthub.testing.entity.Student;
import com.studenthub.testing.exception.StudentNotFoundException;
import com.studenthub.testing.repository.StudentRepository;
import com.studenthub.testing.service.StudentService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Unit tests for StudentService using JUnit 5 and Mockito.
 */
@ExtendWith(MockitoExtension.class)
class StudentServiceTest {

    @Mock
    private StudentRepository studentRepository;

    @InjectMocks
    private StudentService studentService;

    @Test
    void shouldCreateStudentSuccessfully() {
        Student input = new Student(null, "Aarav Kulkarni", "Computer Science", "aarav@studenthub.edu", 88);
        Student saved = new Student(1L, "Aarav Kulkarni", "Computer Science", "aarav@studenthub.edu", 88);

        when(studentRepository.save(input)).thenReturn(saved);

        Student result = studentService.createStudent(input);

        assertThat(result.getStudentId()).isEqualTo(1L);
        assertThat(result.getStudentName()).isEqualTo("Aarav Kulkarni");
        verify(studentRepository, times(1)).save(input);
    }

    @Test
    void shouldRetrieveStudentById() {
        Student existing = new Student(1L, "Meera Nair", "IT", "meera@studenthub.edu", 92);
        when(studentRepository.findById(1L)).thenReturn(Optional.of(existing));

        Student result = studentService.getStudentById(1L);

        assertThat(result.getEmail()).isEqualTo("meera@studenthub.edu");
        verify(studentRepository).findById(1L);
    }

    @Test
    void shouldRetrieveAllStudents() {
        List<Student> list = List.of(
                new Student(1L, "Aarav Kulkarni", "CS", "aarav@studenthub.edu", 88),
                new Student(2L, "Meera Nair", "IT", "meera@studenthub.edu", 92)
        );
        when(studentRepository.findAll()).thenReturn(list);

        List<Student> result = studentService.getAllStudents();

        assertThat(result).hasSize(2);
        verify(studentRepository).findAll();
    }

    @Test
    void shouldThrowStudentNotFoundExceptionWhenMissing() {
        when(studentRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> studentService.getStudentById(99L))
                .isInstanceOf(StudentNotFoundException.class)
                .hasMessageContaining("99");

        verify(studentRepository).findById(99L);
    }

    @Test
    void shouldDeleteStudentWhenFound() {
        Student existing = new Student(1L, "Rohan Deshmukh", "ECE", "rohan@studenthub.edu", 76);
        when(studentRepository.findById(1L)).thenReturn(Optional.of(existing));

        studentService.deleteStudent(1L);

        verify(studentRepository).findById(1L);
        verify(studentRepository).delete(existing);
    }

    @Test
    void shouldNotDeleteWhenStudentNotFound() {
        when(studentRepository.findById(500L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> studentService.deleteStudent(500L))
                .isInstanceOf(StudentNotFoundException.class);

        verify(studentRepository, never()).delete(org.mockito.ArgumentMatchers.any());
    }
}
