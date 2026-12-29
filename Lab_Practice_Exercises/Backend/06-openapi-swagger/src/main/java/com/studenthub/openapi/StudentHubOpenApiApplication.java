package com.studenthub.openapi;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Contact;
import io.swagger.v3.oas.annotations.info.Info;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@OpenAPIDefinition(
        info = @Info(
                title = "StudentHub REST API",
                version = "1.0.0",
                description = "Wipro TalentNext Lab — Student Management API documented with Springdoc OpenAPI 3",
                contact = @Contact(name = "StudentHub Team", email = "support@studenthub.edu")
        )
)
public class StudentHubOpenApiApplication {

    public static void main(String[] args) {
        SpringApplication.run(StudentHubOpenApiApplication.class, args);
    }
}
