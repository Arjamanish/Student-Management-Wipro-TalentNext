# Module 13 — GenAI and Backend Evaluation

> [!NOTE]
> These demonstrations document structured GenAI-assisted engineering workflows applied directly to the **StudentHub** Spring Boot codebase. No external GenAI API key or runtime integration is claimed or simulated.

## 1. Generating Sample REST API Test Cases
**Target Endpoint**: `POST /students` in `04-exception-handling-validation` (`StudentValidationController`).

**Prompt Used**:
> Generate JUnit 5 + MockMvc test cases for `POST /students` covering valid creation (`201 Created`), invalid email/blank name/out-of-range marks (`400 Bad Request`), and duplicate email (`409 Conflict`).

**Generated & Verified Test Cases** (implemented in [StudentValidationIntegrationTest.java](file:///D:/WTN-FullStack-Practice/Backend/04-exception-handling-validation/src/test/java/com/studenthub/validation/StudentValidationIntegrationTest.java)):
1. `shouldRejectInvalidBeanValidationPayload` — sends `studentName=""`, `email="not-an-email"`, `marks=120`; asserts HTTP `400` and field-level `validationErrors`.
2. `shouldReturn409OnDuplicateEmail` — sends an existing `email`; asserts HTTP `409 Conflict` from `DuplicateStudentException`.
3. `shouldUpdateValidStudentViaPut` — sends valid payload to `PUT /students/{id}`; asserts HTTP `200 OK` and updated fields.

**Expected Result**: All test cases execute via `mvn test` with 0 failures.

---

## 2. Explaining Spring Boot Exceptions and Debugging
**Observed Exception Example** (encountered during Module 8–10 live integration testing):
```text
WARN o.s.c.l.core.RoundRobinLoadBalancer : No servers available for service: student-service
503 Service Unavailable on GET http://localhost:18080/api/students
```

**Root Cause Analysis**:
1. `api-gateway` registered with Eureka simultaneously with `student-service`.
2. By default, Eureka Server caches registry responses for 30s (`response-cache-update-interval-ms=30000`) and Eureka clients poll every 30s (`registry-fetch-interval-seconds=30`).
3. Requests sent during the first 30 seconds hit an empty local discovery cache in `RoundRobinLoadBalancer`.

**Fix Applied**:
- Reduced `eureka.server.response-cache-update-interval-ms=3000` in `eureka-server` and `eureka.client.registry-fetch-interval-seconds=5` in all Eureka clients.
- Verified `GET /api/students`, `GET /api/courses`, and `GET /api/marks/student/1/details` through `api-gateway` return `200 OK`.

---

## 3. Generating SQL Queries and Verifying Correctness
**Prompt Used**:
> Write MySQL 8 verification queries for `studentdb` and `studentdb_advanced` to list students with their department, city, and enrolled course count, plus department-wise average marks.

**Generated SQL**:
```sql
-- Department-wise student count and average marks (Backend/database/03-verify-studentdb.sql)
SELECT department, COUNT(*) AS student_count, ROUND(AVG(marks), 2) AS avg_marks
FROM students
GROUP BY department;

-- Joined One-to-One + Many-to-One + Many-to-Many check (Backend/database/04-verify-studentdb-advanced.sql)
SELECT s.student_id, s.student_name, d.department_name, a.city, COUNT(sc.course_id) AS enrolled_courses
FROM students s
LEFT JOIN departments d ON s.department_id = d.department_id
LEFT JOIN addresses a ON s.address_id = a.address_id
LEFT JOIN student_courses sc ON s.student_id = sc.student_id
GROUP BY s.student_id, s.student_name, d.department_name, a.city;
```

**Verification**:
- `GROUP BY` includes all non-aggregated columns (`s.student_id, s.student_name, d.department_name, a.city`) to satisfy MySQL 8 `ONLY_FULL_GROUP_BY` mode.
- `LEFT JOIN` ensures students without courses or addresses are still reported with `enrolled_courses = 0`.

---

## 4. Reviewing Spring Boot Service Classes
**Target Class**: [StudentValidationService.java](file:///D:/WTN-FullStack-Practice/Backend/04-exception-handling-validation/src/main/java/com/studenthub/validation/service/StudentValidationService.java)

**Review Findings & Improvements Applied**:
1. **Uniqueness Check on Update**: Initial `createStudent` checked duplicate email, whereas `updateStudent` could fail with a raw SQL `DataIntegrityViolationException` if changing email to another student's email. Added `.filter(other -> !other.getStudentId().equals(id))` before throwing `DuplicateStudentException`.
2. **Transaction Boundaries**: Class-level `@Transactional` with `@Transactional(readOnly = true)` on read methods avoids unnecessary Hibernate dirty-checking overhead.
3. **ID Reset on Create**: `student.setStudentId(null)` prevents clients from overwriting existing rows via `POST /students`.
