# Module 7 — Monolithic Architecture

## 1. Exercise Objective
Implement a unified monolithic StudentHub Spring Boot application containing **Department**, **Student**, **Course**, and **Marks** modules in a single deployable JAR sharing one database and JVM, and document its module dependencies versus microservices.

## 2. Architecture Diagram & Module Dependencies

```mermaid
flowchart TB
    Client["HTTP Client / Frontend"] --> Monolith["StudentHub Monolith (:8080, Single JVM)"]
    subgraph Monolith
        Dept["Department Module"]
        Student["Student Module"]
        Course["Course Module"]
        Marks["Marks Module"]
        Student -->|in-process call| Dept
        Marks -->|in-process call| Student
        Marks -->|in-process call| Course
    end
    Dept --> DB[("Single Shared Database")]
    Student --> DB
    Course --> DB
    Marks --> DB
```

### Module Dependencies
- **Department Module**: Independent core lookup module (`DepartmentController -> DepartmentService -> DepartmentRepository`).
- **Course Module**: Independent catalog module (`CourseController -> CourseService -> CourseRepository`).
- **Student Module**: Depends on `DepartmentService` via direct Spring bean injection to validate `departmentId`.
- **Marks Module**: Depends on both `StudentService` and `CourseService` via direct Spring bean injection before saving `MarksRecord`.

## 3. Monolithic vs Microservices Architecture

| Dimension | Monolithic Architecture (Module 7) | Microservices Architecture (Modules 8–10) |
|---|---|---|
| Deployment | Single JAR (`studenthub-monolith`) | Independent JARs (`student-service`, `course-service`, `marks-service`, `eureka-server`, `api-gateway`) |
| Inter-module Calls | Direct in-JVM Java method calls | HTTP/REST via OpenFeign + LoadBalancer + Service Discovery |
| Data Storage | Single shared database (`studenthub_monolith`) | Database-per-service (`student_svc_db`, `course_svc_db`, `marks_svc_db`) |
| Scaling | Scale entire application as one unit | Scale individual services independently |
| Fault Isolation | Unhandled failure or OOM affects entire app | Isolated processes; Resilience4J circuit breakers protect callers |

## 4. Files Implemented
- [DepartmentController.java](file:///D:/WTN-FullStack-Practice/Backend/07-monolithic-architecture/src/main/java/com/studenthub/monolith/department/DepartmentController.java), [DepartmentService.java](file:///D:/WTN-FullStack-Practice/Backend/07-monolithic-architecture/src/main/java/com/studenthub/monolith/department/DepartmentService.java)
- [StudentController.java](file:///D:/WTN-FullStack-Practice/Backend/07-monolithic-architecture/src/main/java/com/studenthub/monolith/student/StudentController.java), [StudentService.java](file:///D:/WTN-FullStack-Practice/Backend/07-monolithic-architecture/src/main/java/com/studenthub/monolith/student/StudentService.java)
- [CourseController.java](file:///D:/WTN-FullStack-Practice/Backend/07-monolithic-architecture/src/main/java/com/studenthub/monolith/course/CourseController.java), [CourseService.java](file:///D:/WTN-FullStack-Practice/Backend/07-monolithic-architecture/src/main/java/com/studenthub/monolith/course/CourseService.java)
- [MarksController.java](file:///D:/WTN-FullStack-Practice/Backend/07-monolithic-architecture/src/main/java/com/studenthub/monolith/marks/MarksController.java), [MarksService.java](file:///D:/WTN-FullStack-Practice/Backend/07-monolithic-architecture/src/main/java/com/studenthub/monolith/marks/MarksService.java)
- [MonolithIntegrationTest.java](file:///D:/WTN-FullStack-Practice/Backend/07-monolithic-architecture/src/test/java/com/studenthub/monolith/MonolithIntegrationTest.java)

## 5. How to Run & Test
```powershell
cd D:\WTN-FullStack-Practice\Backend\07-monolithic-architecture
mvn test
mvn spring-boot:run
```

## 6. Verified Test Results
- `mvn -o test`: **1 test run, 0 failures, 0 errors, 0 skipped** (`MonolithIntegrationTest` exercising Department, Student, Course, and Marks coordination) — `BUILD SUCCESS`.
