package com.studenthub.kafka.controller;

import com.studenthub.kafka.event.StudentRegisteredEvent;
import com.studenthub.kafka.marks.MarksOnboardingRecord;
import com.studenthub.kafka.marks.MarksOnboardingRepository;
import com.studenthub.kafka.producer.StudentEventProducer;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;
import java.util.concurrent.atomic.AtomicLong;

@RestController
@RequestMapping("/api/kafka")
public class StudentKafkaController {

    private final StudentEventProducer producer;
    private final MarksOnboardingRepository marksRepository;
    private final AtomicLong studentSeq = new AtomicLong(100);

    public StudentKafkaController(StudentEventProducer producer, MarksOnboardingRepository marksRepository) {
        this.producer = producer;
        this.marksRepository = marksRepository;
    }

    public record StudentRegistrationRequest(
            @NotBlank String studentName,
            @NotBlank String department,
            @NotBlank @Email String email,
            @NotNull @Min(0) @Max(100) Double marks
    ) {
    }

    @PostMapping("/students/register")
    public ResponseEntity<StudentRegisteredEvent> registerStudent(@Valid @RequestBody StudentRegistrationRequest request) {
        long id = studentSeq.incrementAndGet();
        StudentRegisteredEvent event = new StudentRegisteredEvent(
                id,
                request.studentName(),
                request.department(),
                request.email(),
                request.marks(),
                Instant.now()
        );
        producer.publishStudentRegistered(event);
        return ResponseEntity.status(HttpStatus.ACCEPTED).body(event);
    }

    @GetMapping("/marks")
    public ResponseEntity<List<MarksOnboardingRecord>> getConsumedMarksRecords() {
        return ResponseEntity.ok(marksRepository.findAll());
    }
}
