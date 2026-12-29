package com.studenthub.kafka;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.kafka.config.TopicBuilder;

@SpringBootApplication
public class StudentHubKafkaApplication {

    public static void main(String[] args) {
        SpringApplication.run(StudentHubKafkaApplication.class, args);
    }

    @Bean
    public NewTopic studentEventsTopic(@Value("${studenthub.kafka.topic}") String topicName) {
        return TopicBuilder.name(topicName).partitions(1).replicas(1).build();
    }
}
