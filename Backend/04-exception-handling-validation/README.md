# Module 4 — Exception Handling and Validation

## 1. Exercise Objective
Add Bean Validation constraints and centralized exception handling to the StudentHub REST API using `@Valid`, custom exceptions, and `@ControllerAdvice`.

## 2. Concepts Covered
- Custom exceptions: `StudentNotFoundException`, `DuplicateStudentException`, `InvalidMarksException`
- `@ControllerAdvice` and `@ExceptionHandler`
- Bean Validation: `@Valid`, `@NotBlank`, `@Email`, `@Min(0)`, `@Max(100)`
- Structured `ApiErrorResponse` JSON payload

## 3. Files Implemented
- [pom.xml](file:///D:/WTN-FullStack-Practice/Backend/04-exception-handling-validation/pom.xml)
- [Student.java](file:///D:/WTN-FullStack-Practice/Backend/04-exception-handling-validation/src/main/java/com/studenthub/validation/entity/Student.java)
- [GlobalExceptionHandler.java](file:///D:/WTN-FullStack-Practice/Backend/04-exception-handling-validation/src/main/java/com/studenthub/validation/exception/GlobalExceptionHandler.java)
- [StudentNotFoundException.java](file:///D:/WTN-FullStack-Practice/Backend/04-exception-handling-validation/src/main/java/com/studenthub/validation/exception/StudentNotFoundException.java), [DuplicateStudentException.java](file:///D:/WTN-FullStack-Practice/Backend/04-exception-handling-validation/src/main/java/com/studenthub/validation/exception/DuplicateStudentException.java), [InvalidMarksException.java](file:///D:/WTN-FullStack-Practice/Backend/04-exception-handling-validation/src/main/java/com/studenthub/validation/exception/InvalidMarksException.java)
- [StudentValidationService.java](file:///D:/WTN-FullStack-Practice/Backend/04-exception-handling-validation/src/main/java/com/studenthub/validation/service/StudentValidationService.java)
- [StudentValidationController.java](file:///D:/WTN-FullStack-Practice/Backend/04-exception-handling-validation/src/main/java/com/studenthub/validation/controller/StudentValidationController.java)
- [StudentValidationIntegrationTest.java](file:///D:/WTN-FullStack-Practice/Backend/04-exception-handling-validation/src/test/java/com/studenthub/validation/StudentValidationIntegrationTest.java)

## 4. How to Run
```powershell
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "<your-mysql-password>"
cd D:\WTN-FullStack-Practice\Backend\04-exception-handling-validation
mvn spring-boot:run
```

## 5. Expected Output
- Invalid `POST /students` returns `400 Bad Request` with `validationErrors`.
- Duplicate email returns `409 Conflict`.
- Missing student ID returns `404 Not Found`.
- `PATCH /students/{id}/marks?marks=-5` returns `400 Bad Request`.

## 6. How to Test
```powershell
mvn test
```

## 7. Verified Test Results (Status: PARTIALLY VERIFIED)
- `mvn -o clean test` (H2 `test` profile in MySQL compatibility mode): **5 tests run, 0 failures, 0 errors, 0 skipped** (`StudentValidationIntegrationTest`) — `BUILD SUCCESS`.
- Live MySQL 8.0.41 execution remains **pending** local `DB_USERNAME` / `DB_PASSWORD` credentials.
