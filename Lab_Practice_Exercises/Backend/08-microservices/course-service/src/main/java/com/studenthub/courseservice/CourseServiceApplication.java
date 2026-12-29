package com.studenthub.courseservice;

import com.studenthub.courseservice.entity.Course;
import com.studenthub.courseservice.repository.CourseRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import java.util.List;

@SpringBootApplication
public class CourseServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(CourseServiceApplication.class, args);
    }

    @Bean
    CommandLineRunner seedCourses(CourseRepository repository) {
        return args -> {
            if (repository.count() == 0) {
                repository.saveAll(List.of(
                        new Course("CS301", "Spring Boot & Microservices", 4, "Computer Science"),
                        new Course("CS302", "Modern ReactJS Development", 3, "Computer Science"),
                        new Course("IT305", "Angular & TypeScript Engineering", 4, "Information Technology"),
                        new Course("EC310", "Embedded IoT Systems", 3, "Electronics")
                ));
            }
        };
    }
}
