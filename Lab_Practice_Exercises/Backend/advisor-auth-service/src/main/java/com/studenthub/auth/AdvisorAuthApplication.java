package com.studenthub.auth;

import com.studenthub.auth.entity.AdvisorAccount;
import com.studenthub.auth.repository.AdvisorAccountRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootApplication
public class AdvisorAuthApplication {

    public static void main(String[] args) {
        SpringApplication.run(AdvisorAuthApplication.class, args);
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(10);
    }

    @Bean
    CommandLineRunner seedAdvisors(AdvisorAccountRepository repository,
                                   PasswordEncoder encoder,
                                   @Value("${ADVISOR_SEED_PASSWORD:}") String seedPassword) {
        return args -> {
            if (repository.count() == 0 && seedPassword != null && !seedPassword.isBlank()) {
                repository.save(new AdvisorAccount(
                        "Dr. Ananya Kulkarni",
                        "advisor@studenthub.edu",
                        encoder.encode(seedPassword),
                        "ACADEMIC_ADVISOR",
                        "Computer Science"
                ));
                repository.save(new AdvisorAccount(
                        "Prof. Vikram Menon",
                        "admin@studenthub.edu",
                        encoder.encode(seedPassword),
                        "ADMINISTRATOR",
                        "Academic Administration"
                ));
            }
        };
    }
}
