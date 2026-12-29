package com.studenthub.studentservice;

import com.studenthub.studentservice.entity.Student;
import com.studenthub.studentservice.repository.StudentRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import java.util.List;

@SpringBootApplication
public class StudentServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(StudentServiceApplication.class, args);
    }

    @Bean
    CommandLineRunner seedStudents(StudentRepository repository) {
        return args -> {
            if (repository.count() == 0) {
                repository.saveAll(List.of(
                        new Student("Aarav Kulkarni", "Computer Science", "aarav.kulkarni@studenthub.edu", 88.5),
                        new Student("Meera Nair", "Information Technology", "meera.nair@studenthub.edu", 92.0),
                        new Student("Rohan Deshmukh", "Electronics", "rohan.deshmukh@studenthub.edu", 76.0),
                        new Student("Sneha Chatterjee", "Computer Science", "sneha.chatterjee@studenthub.edu", 84.5),
                        new Student("Vikram Iyer", "Mechanical", "vikram.iyer@studenthub.edu", 71.5)
                ));
            }
        };
    }
}
