# Module 2 — Spring Data JPA and MySQL

## 1. Exercise Objective
Replace in-memory storage with persistent relational storage using Spring Data JPA, Hibernate, and MySQL (`studentdb`), demonstrating built-in `JpaRepository` CRUD operations and derived query methods.

## 2. Concepts Covered
- JPA entity mapping (`@Entity`, `@Table`, `@Id`, `@GeneratedValue`, `@Column`)
- `JpaRepository<Student, Long>` (`save`, `findAll`, `findById`, `deleteById`)
- Derived query methods: `findByDepartment`, `findByStudentNameContainingIgnoreCase`, `findByMarksGreaterThan`
- Environment-variable database configuration (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`) without hardcoded secrets

## 3. Files Implemented
- [pom.xml](file:///D:/WTN-FullStack-Practice/Backend/02-spring-data-jpa/pom.xml)
- [application.properties](file:///D:/WTN-FullStack-Practice/Backend/02-spring-data-jpa/src/main/resources/application.properties)
- [application.properties.example](file:///D:/WTN-FullStack-Practice/Backend/02-spring-data-jpa/src/main/resources/application.properties.example)
- [StudentHubJpaApplication.java](file:///D:/WTN-FullStack-Practice/Backend/02-spring-data-jpa/src/main/java/com/studenthub/jpa/StudentHubJpaApplication.java)
- [Student.java](file:///D:/WTN-FullStack-Practice/Backend/02-spring-data-jpa/src/main/java/com/studenthub/jpa/entity/Student.java)
- [StudentRepository.java](file:///D:/WTN-FullStack-Practice/Backend/02-spring-data-jpa/src/main/java/com/studenthub/jpa/repository/StudentRepository.java)
- [StudentService.java](file:///D:/WTN-FullStack-Practice/Backend/02-spring-data-jpa/src/main/java/com/studenthub/jpa/service/StudentService.java)
- [StudentController.java](file:///D:/WTN-FullStack-Practice/Backend/02-spring-data-jpa/src/main/java/com/studenthub/jpa/controller/StudentController.java)
- [StudentRepositoryTest.java](file:///D:/WTN-FullStack-Practice/Backend/02-spring-data-jpa/src/test/java/com/studenthub/jpa/StudentRepositoryTest.java)
- [StudentControllerIntegrationTest.java](file:///D:/WTN-FullStack-Practice/Backend/02-spring-data-jpa/src/test/java/com/studenthub/jpa/StudentControllerIntegrationTest.java)
- SQL scripts in [Backend/database/](file:///D:/WTN-FullStack-Practice/Backend/database/README.md)

## 4. Database Setup & How to Run
1. Run the SQL scripts in MySQL:
   ```powershell
   cmd /c 'mysql -u root -p < "D:\WTN-FullStack-Practice\Backend\database\01-create-studentdb.sql"'
   cmd /c 'mysql -u root -p < "D:\WTN-FullStack-Practice\Backend\database\02-seed-studenthub.sql"'
   ```
2. Export database credentials via environment variables:
   ```powershell
   $env:DB_USERNAME = "root"
   $env:DB_PASSWORD = "<your-mysql-password>"
   ```
3. Run the application:
   ```powershell
   cd D:\WTN-FullStack-Practice\Backend\02-spring-data-jpa
   mvn spring-boot:run
   ```

## 5. Expected Output & API Endpoints
- `GET /students` — returns all persisted student rows
- `GET /students/{id}` — returns a student by ID or `404 Not Found`
- `POST /students` — inserts a new student (`201 Created`)
- `PUT /students/{id}` — updates an existing student (`200 OK`)
- `DELETE /students/{id}` — deletes a student (`204 No Content`)
- `GET /students/department/{department}` — derived query `findByDepartment`
- `GET /students/search?name=...` — derived query `findByStudentNameContainingIgnoreCase` (partial, case-insensitive)
- `GET /students/top?minMarks=...` — derived query `findByMarksGreaterThan`

## 6. How to Test & Verify in MySQL
Run the automated repository + integration test suite (H2 in MySQL compatibility mode):
```powershell
mvn clean test
```
Verify records directly in MySQL:
```powershell
cmd /c 'mysql -u root -p < "D:\WTN-FullStack-Practice\Backend\database\03-verify-studentdb.sql"'
```

## 7. Verified Test Results (Status: PARTIALLY VERIFIED)
- **Automated QA (`mvn clean test`, H2 `test` profile in MySQL compatibility mode)**: **7 tests run, 0 failures, 0 errors, 0 skipped** — `BUILD SUCCESS`
  - `StudentRepositoryTest`: 1 passed (CRUD, `findByDepartment`, `findByStudentNameContainingIgnoreCase` for `Aarav`, `aarav`, and nonexistent name, `findByMarksGreaterThan`)
  - `StudentServiceTest`: 5 passed (Mockito unit tests)
  - `StudentControllerIntegrationTest`: 1 passed (MockMvc end-to-end CRUD, derived queries, partial case-insensitive search, `400` validation on blank name, `404` after delete)
- **Live MySQL Verification**: **Pending** — local MySQL 8.0.41 service is running, but live database startup and endpoint testing require setting `DB_USERNAME` / `DB_PASSWORD` environment variables (and running `Backend/database/01-create-studentdb.sql` & `02-seed-studenthub.sql`).
