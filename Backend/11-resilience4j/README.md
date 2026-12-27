# Module 11 — Resilience4J Circuit Breaker

## 1. Exercise Objective
Protect Course Service calls using Resilience4J Circuit Breaker (`courseServiceBreaker`), verifying failure thresholds, wait duration, fallback responses, and the `CLOSED -> OPEN -> HALF_OPEN` lifecycle.

## 2. Configuration (`application.properties`)
- `slidingWindowSize=4`, `minimumNumberOfCalls=4`
- `failureRateThreshold=50`
- `waitDurationInOpenState=3s`
- `permittedNumberOfCallsInHalfOpenState=2`
- `automaticTransitionFromOpenToHalfOpenEnabled=true`

## 3. Files Implemented
- [pom.xml](file:///D:/WTN-FullStack-Practice/Backend/11-resilience4j/pom.xml)
- [application.properties](file:///D:/WTN-FullStack-Practice/Backend/11-resilience4j/src/main/resources/application.properties)
- [CourseResilientService.java](file:///D:/WTN-FullStack-Practice/Backend/11-resilience4j/src/main/java/com/studenthub/resilience/service/CourseResilientService.java)
- [ResilienceController.java](file:///D:/WTN-FullStack-Practice/Backend/11-resilience4j/src/main/java/com/studenthub/resilience/controller/ResilienceController.java)
- [CircuitBreakerStateTransitionTest.java](file:///D:/WTN-FullStack-Practice/Backend/11-resilience4j/src/test/java/com/studenthub/resilience/CircuitBreakerStateTransitionTest.java)

## 4. Reproducing Circuit Breaker States Manually
1. Start Module 11 (`mvn spring-boot:run`) on port `8084` (optionally start `course-service` on `8082` for live `CLOSED` responses).
2. Check initial state: `GET http://localhost:8084/api/resilience/circuit-state` -> `CLOSED`.
3. Trigger 4 simulated failures:
   ```powershell
   1..4 | ForEach-Object { Invoke-RestMethod "http://localhost:8084/api/resilience/courses/1?simulateFailure=true" }
   ```
   Each returns `RESILIENCE4J-FALLBACK`.
4. Check state: `GET http://localhost:8084/api/resilience/circuit-state` -> `OPEN` (also visible at `/actuator/circuitbreakers`).
5. Wait 3 seconds and check `/api/resilience/circuit-state` again -> `HALF_OPEN`.
6. With `course-service` running, send 2 normal calls (`GET http://localhost:8084/api/resilience/courses/1`) -> transitions back to `CLOSED`.

## 5. How to Test
```powershell
mvn test
```

## 6. Verified Test Results
- `mvn -o test`: **1 test run, 0 failures, 0 errors, 0 skipped** (`CircuitBreakerStateTransitionTest` verifying fallback and full `CLOSED -> OPEN -> HALF_OPEN -> CLOSED` recovery) — `BUILD SUCCESS`.
