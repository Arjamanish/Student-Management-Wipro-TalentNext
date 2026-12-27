package com.studenthub.kafka.consumer;

import com.studenthub.kafka.event.StudentRegisteredEvent;
import com.studenthub.kafka.marks.MarksOnboardingRecord;
import com.studenthub.kafka.marks.MarksOnboardingRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

/**
 * Marks Service consumer listening to student-events and creating initial marks records.
 */
@Service
public class MarksEventConsumer {

    private static final Logger log = LoggerFactory.getLogger(MarksEventConsumer.class);

    private final MarksOnboardingRepository marksRepository;

    public MarksEventConsumer(MarksOnboardingRepository marksRepository) {
        this.marksRepository = marksRepository;
    }

    @KafkaListener(topics = "${studenthub.kafka.topic}", groupId = "${spring.kafka.consumer.group-id}")
    public void handleStudentRegistered(StudentRegisteredEvent event) {
        log.info("Marks Service consumed StudentRegisteredEvent for studentId={} ({})",
                event.getStudentId(), event.getStudentName());

        double initialScore = event.getInitialMarks() != null ? event.getInitialMarks() : 0.0;
        marksRepository.save(new MarksOnboardingRecord(
                event.getStudentId(),
                event.getStudentName(),
                event.getDepartment(),
                initialScore,
                "ONBOARDED_VIA_KAFKA"
        ));
    }
}
