package com.studenthub.eureka;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class EurekaServerApplicationTests {

    @Autowired
    private TestRestTemplate restTemplate;

    @Test
    void shouldLoadEurekaDashboardAndAppsEndpoint() {
        ResponseEntity<String> dashboard = restTemplate.getForEntity("/", String.class);
        assertThat(dashboard.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(dashboard.getBody()).contains("Instances currently registered with Eureka");

        ResponseEntity<String> apps = restTemplate.getForEntity("/eureka/apps", String.class);
        assertThat(apps.getStatusCode()).isEqualTo(HttpStatus.OK);
    }
}
