# Module 12 — Apache Kafka Event-Driven Architecture

## 1. Exercise Objective
Implement an event-driven workflow using Apache Kafka where Student Registration publishes a `StudentRegisteredEvent` to the `student-events` topic and the Marks Service Kafka Consumer consumes the event and persists an onboarding marks record.

## 2. Architecture Flow
```text
POST /api/kafka/students/register
  -> StudentEventProducer (KafkaTemplate)
  -> Kafka Topic: student-events
  -> MarksEventConsumer (@KafkaListener, groupId=marks-service-group)
  -> MarksOnboardingRepository (persisted as ONBOARDED_VIA_KAFKA)
```

## 3. Files Implemented
- [docker-compose.yml](file:///D:/WTN-FullStack-Practice/Backend/12-kafka-event-driven/docker-compose.yml)
- [pom.xml](file:///D:/WTN-FullStack-Practice/Backend/12-kafka-event-driven/pom.xml)
- [StudentRegisteredEvent.java](file:///D:/WTN-FullStack-Practice/Backend/12-kafka-event-driven/src/main/java/com/studenthub/kafka/event/StudentRegisteredEvent.java)
- [StudentEventProducer.java](file:///D:/WTN-FullStack-Practice/Backend/12-kafka-event-driven/src/main/java/com/studenthub/kafka/producer/StudentEventProducer.java)
- [MarksEventConsumer.java](file:///D:/WTN-FullStack-Practice/Backend/12-kafka-event-driven/src/main/java/com/studenthub/kafka/consumer/MarksEventConsumer.java)
- [StudentKafkaController.java](file:///D:/WTN-FullStack-Practice/Backend/12-kafka-event-driven/src/main/java/com/studenthub/kafka/controller/StudentKafkaController.java)
- [KafkaStudentEventIntegrationTest.java](file:///D:/WTN-FullStack-Practice/Backend/12-kafka-event-driven/src/test/java/com/studenthub/kafka/KafkaStudentEventIntegrationTest.java)

## 4. How to Run with Local Docker Kafka
1. Start Docker Desktop and launch Kafka:
   ```powershell
   cd D:\WTN-FullStack-Practice\Backend\12-kafka-event-driven
   docker compose up -d
   ```
2. Start the Spring Boot app (`port 8085`):
   ```powershell
   mvn spring-boot:run
   ```
3. Publish a student registration event and inspect consumed marks records:
   ```powershell
   Invoke-RestMethod -Uri http://localhost:8085/api/kafka/students/register -Method Post -ContentType 'application/json' -Body '{"studentName":"Ananya Verma","department":"Computer Science","email":"ananya@studenthub.edu","marks":91.5}'
   Invoke-RestMethod -Uri http://localhost:8085/api/kafka/marks -Method Get
   ```

## 5. How to Test (EmbeddedKafka)
Runs against a real in-process Apache Kafka broker via `@EmbeddedKafka`:
```powershell
mvn test
```

## 6. Verified Test Results
- `mvn test`: **1 test run, 0 failures, 0 errors, 0 skipped** (`KafkaStudentEventIntegrationTest` publishing `StudentRegisteredEvent` to `student-events` and verifying persistence in `MarksOnboardingRepository`) — `BUILD SUCCESS`.
- Note: Running against external Docker Kafka (`docker compose up -d`) requires starting Docker Desktop on the host.
