package com.studenthub.marksservice;

import com.studenthub.marksservice.entity.MarksRecord;
import com.studenthub.marksservice.repository.MarksRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.context.annotation.Bean;

import java.util.List;

@SpringBootApplication
@EnableFeignClients
public class MarksServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(MarksServiceApplication.class, args);
    }

    @Bean
    CommandLineRunner seedMarks(MarksRepository repository) {
        return args -> {
            if (repository.count() == 0) {
                repository.saveAll(List.of(
                        new MarksRecord(1L, 1L, 88.5),
                        new MarksRecord(1L, 2L, 91.0),
                        new MarksRecord(2L, 3L, 92.0)
                ));
            }
        };
    }
}
