# Module 1 — Spring REST API Fundamentals

## 1. Exercise Objective
Build a foundational Spring Boot REST API for the **StudentHub** domain using an in-memory collection to demonstrate HTTP methods, status codes, and layered architecture (`Controller -> Service -> Model`).

## 2. Concepts Covered
- `@SpringBootApplication`, `@RestController`, `@RequestMapping`
- `@GetMapping`, `@PostMapping`, `@PutMapping`, `@DeleteMapping`
- `@PathVariable` and `@RequestBody`
- Proper HTTP status codes (`200 OK`, `201 Created`, `204 No Content`, `400 Bad Request`, `404 Not Found`)
- Thread-safe in-memory storage with `ConcurrentHashMap` and `AtomicLong`

## 3. Files Implemented
- [pom.xml](file:///D:/WTN-FullStack-Practice/Backend/01-spring-rest-fundamentals/pom.xml)
- [application.properties](file:///D:/WTN-FullStack-Practice/Backend/01-spring-rest-fundamentals/src/main/resources/application.properties)
- [StudentHubRestApplication.java](file:///D:/WTN-FullStack-Practice/Backend/01-spring-rest-fundamentals/src/main/java/com/studenthub/restfundamentals/StudentHubRestApplication.java)
- [Student.java](file:///D:/WTN-FullStack-Practice/Backend/01-spring-rest-fundamentals/src/main/java/com/studenthub/restfundamentals/model/Student.java)
- [StudentService.java](file:///D:/WTN-FullStack-Practice/Backend/01-spring-rest-fundamentals/src/main/java/com/studenthub/restfundamentals/service/StudentService.java)
- [StudentController.java](file:///D:/WTN-FullStack-Practice/Backend/01-spring-rest-fundamentals/src/main/java/com/studenthub/restfundamentals/controller/StudentController.java)
- [StudentControllerTest.java](file:///D:/WTN-FullStack-Practice/Backend/01-spring-rest-fundamentals/src/test/java/com/studenthub/restfundamentals/StudentControllerTest.java)

## 4. How to Run
```powershell
cd D:\WTN-FullStack-Practice\Backend\01-spring-rest-fundamentals
mvn spring-boot:run
```
Application runs on `http://localhost:8080`.

## 5. Expected Output
- `GET /students` returns `200 OK` with the 5 seeded StudentHub student records (`studentId` 101–105).
- `GET /students/101` returns `200 OK` with Aarav Kulkarni's record.
- `POST /students` creates a new record and returns `201 Created` with a `Location` header.
- `PUT /students/{id}` updates the student and returns `200 OK`.
- `DELETE /students/{id}` removes the student and returns `204 No Content`.

## 6. How to Test
Run the automated MockMvc test suite:
```powershell
mvn test
```
Or test live endpoints with PowerShell `Invoke-RestMethod`:
```powershell
Invoke-RestMethod -Uri http://localhost:8080/students -Method Get
```
