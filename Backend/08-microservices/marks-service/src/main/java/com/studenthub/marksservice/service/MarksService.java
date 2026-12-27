package com.studenthub.marksservice.service;

import com.studenthub.marksservice.client.CourseClient;
import com.studenthub.marksservice.client.StudentClient;
import com.studenthub.marksservice.dto.CourseDto;
import com.studenthub.marksservice.dto.EnrichedMarksDto;
import com.studenthub.marksservice.dto.StudentDto;
import com.studenthub.marksservice.entity.MarksRecord;
import com.studenthub.marksservice.repository.MarksRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MarksService {

    private final MarksRepository repository;
    private final StudentClient studentClient;
    private final CourseClient courseClient;

    public MarksService(MarksRepository repository, StudentClient studentClient, CourseClient courseClient) {
        this.repository = repository;
        this.studentClient = studentClient;
        this.courseClient = courseClient;
    }

    public List<MarksRecord> findAll() {
        return repository.findAll();
    }

    public MarksRecord create(MarksRecord record) {
        record.setMarksId(null);
        return repository.save(record);
    }

    public List<EnrichedMarksDto> getEnrichedMarksForStudent(Long studentId) {
        StudentDto student = studentClient.getStudentById(studentId);
        return repository.findByStudentId(studentId).stream().map(record -> {
            CourseDto course = courseClient.getCourseById(record.getCourseId());
            return new EnrichedMarksDto(record.getMarksId(), student, course, record.getScore());
        }).toList();
    }
}
