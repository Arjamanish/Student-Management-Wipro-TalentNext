package com.studenthub.kafka;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.studenthub.kafka.controller.StudentKafkaController.StudentRegistrationRequest;
import com.studenthub.kafka.marks.MarksOnboardingRecord;
import com.studenthub.kafka.marks.MarksOnboardingRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.kafka.test.context.EmbeddedKafka;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Duration;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
        "spring.kafka.bootstrap-servers=${spring.embedded.kafka.brokers}"
})
@EmbeddedKafka(partitions = 1, topics = {"student-events"})
@AutoConfigureMockMvc
@DirtiesContext
class KafkaStudentEventIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private MarksOnboardingRepository marksRepository;

    @Test
    void shouldPublishStudentRegistrationEventAndConsumeIntoMarksService() throws Exception {
        StudentRegistrationRequest req = new StudentRegistrationRequest(
                "Ananya Verma", "Computer Science", "ananya.verma@studenthub.edu", 91.5);

        String response = mockMvc.perform(post("/api/kafka/students/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isAccepted())
                .andExpect(jsonPath("$.studentName").value("Ananya Verma"))
                .andReturn().getResponse().getContentAsString();

        Long studentId = objectMapper.readTree(response).get("studentId").asLong();

        // Poll up to 10 seconds for the Kafka consumer to receive and persist the event
        Optional<MarksOnboardingRecord> consumed = Optional.empty();
        long deadline = System.currentTimeMillis() + Duration.ofSeconds(10).toMillis();
        while (System.currentTimeMillis() < deadline) {
            consumed = marksRepository.findByStudentId(studentId);
            if (consumed.isPresent()) {
                break;
            }
            Thread.sleep(200);
        }

        assertThat(consumed).isPresent();
        assertThat(consumed.get().getStudentName()).isEqualTo("Ananya Verma");
        assertThat(consumed.get().getScore()).isEqualTo(91.5);
        assertThat(consumed.get().getStatus()).isEqualTo("ONBOARDED_VIA_KAFKA");
    }
}
