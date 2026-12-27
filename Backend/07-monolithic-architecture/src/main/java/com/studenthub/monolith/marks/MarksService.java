package com.studenthub.monolith.marks;

import com.studenthub.monolith.course.CourseService;
import com.studenthub.monolith.student.StudentService;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Marks Module coordinates with StudentService and CourseService inside the same JVM.
 */
@Service
public class MarksService {

    private final MarksRepository repository;
    private final StudentService studentService;
    private final CourseService courseService;

    public MarksService(MarksRepository repository, StudentService studentService, CourseService courseService) {
        this.repository = repository;
        this.studentService = studentService;
        this.courseService = courseService;
    }

    public MarksRecord recordMarks(MarksRecord record) {
        studentService.findById(record.getStudentId());
        courseService.findById(record.getCourseId());
        return repository.save(record);
    }

    public List<MarksRecord> findByStudentId(Long studentId) {
        return repository.findByStudentId(studentId);
    }
}
