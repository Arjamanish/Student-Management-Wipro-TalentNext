package com.studenthub.kafka.producer;

import com.studenthub.kafka.event.StudentRegisteredEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

/**
 * Publishes StudentRegisteredEvent messages to the student-events Kafka topic.
 */
@Service
public class StudentEventProducer {

    private static final Logger log = LoggerFactory.getLogger(StudentEventProducer.class);

    private final KafkaTemplate<String, StudentRegisteredEvent> kafkaTemplate;
    private final String topicName;

    public StudentEventProducer(KafkaTemplate<String, StudentRegisteredEvent> kafkaTemplate,
                                @Value("${studenthub.kafka.topic}") String topicName) {
        this.kafkaTemplate = kafkaTemplate;
        this.topicName = topicName;
    }

    public void publishStudentRegistered(StudentRegisteredEvent event) {
        log.info("Publishing StudentRegisteredEvent to topic={} for studentId={}", topicName, event.getStudentId());
        kafkaTemplate.send(topicName, String.valueOf(event.getStudentId()), event);
    }
}
