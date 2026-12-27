# Module 3 — Spring Data JPA Advanced Operations

## 1. Module Objectives
Implement advanced Spring Data JPA features for the **StudentHub** domain inside `Backend/03-jpa-advanced`:
1. Pagination (`Pageable` / `Page<Student>`)
2. Sorting by `studentName` and `marks`
3. Department-based filtering (case-insensitive)
4. `@OneToOne` relationship (`Student` <-> `Address`, with `CascadeType.ALL` and `orphanRemoval = true`)
5. `@OneToMany` / `@ManyToOne` relationship (`Department` <-> `Student`)
6. `@ManyToMany` relationship with `@JoinTable` (`Student` <-> `Course`)
7. Custom JPQL queries (`@Query`) for top performers, course enrollment lookup, and department marks summary
8. Recursion-safe JSON serialization and centralized validation / error handling

## 2. Technologies Used
- Java 21, Spring Boot 3.4.1
- Spring Web, Spring Data JPA (Hibernate ORM 6.6.4), Bean Validation (`jakarta.validation`)
- MySQL Connector/J (runtime), H2 Database (test profile in MySQL mode)
- JUnit 5, Mockito, Spring MockMvc

## 3. Project Structure
```text
03-jpa-advanced/
├── pom.xml
├── README.md
└── src/
    ├── main/
    │   ├── java/com/studenthub/jpaadvanced/
    │   │   ├── StudentHubJpaAdvancedApplication.java
    │   │   ├── controller/StudentAdvancedController.java
    │   │   ├── dto/CreateStudentRequest.java
    │   │   ├── entity/{Address,Course,Department,Student}.java
    │   │   ├── exception/{GlobalExceptionHandler,ResourceNotFoundException}.java
    │   │   ├── repository/{Course,Department,Student}Repository.java
    │   │   └── service/StudentAdvancedService.java
    │   └── resources/
    │       ├── application.properties
    │       └── application.properties.example
    └── test/
        ├── java/com/studenthub/jpaadvanced/
        │   ├── StudentAdvancedControllerTest.java
        │   ├── StudentAdvancedIntegrationTest.java
        │   ├── StudentAdvancedServiceTest.java
        │   └── StudentRepositoryTest.java
        └── resources/application-test.properties
```

## 4. Entity Relationships & JSON Cycle Prevention
- **`Student` <-> `Address` (`@OneToOne`)**: `Student` owns `address_id` FK (`CascadeType.ALL`, `orphanRemoval = true`); `@JsonManagedReference` / `@JsonBackReference` prevents infinite JSON recursion.
- **`Department` <-> `Student` (`@OneToMany` / `@ManyToOne`)**: `Student` owns `department_id` FK (`FetchType.EAGER`); `Department` uses `cascade = {CascadeType.PERSIST, CascadeType.MERGE}` and `@JsonIgnore` on `students` so deleting a student never deletes the department and deleting a department doesn't wipe unrelated students.
- **`Student` <-> `Course` (`@ManyToMany`)**: Joined via `student_courses(student_id, course_id)`; `@JsonIgnoreProperties` on `Student.courses` and `@JsonIgnore` on `Course.enrolledStudents` prevent cyclic JSON serialization; bidirectional helper methods on `Student` (`addCourse`, `removeCourse`, `replaceCourses`, `clearCourses`) keep both sides consistent in memory without cascading deletes to `Course`; `spring.jpa.open-in-view=false` is enabled.

## 5. API Endpoints
- `GET /students?page=0&size=5&sortBy=studentName&direction=asc&department=...` — paginated, sorted, optional department filter (`200`, `400` on invalid `page`, `size`, `sortBy` [`studentName`, `marks`], or `direction` [`asc`, `desc`])
- `GET /students/{id}` — retrieve student with address, department, courses (`200`, `404`)
- `GET /students/sorted-by-name` — sorted ascending by `studentName` (`200`)
- `GET /students/sorted-by-marks` — sorted descending by `marks` (`200`)
- `GET /students/top-performers?minMarks=80.0` — JPQL top performers (`200`, `400` if out of 0–100)
- `GET /students/by-course/{courseCode}` — JPQL Many-to-Many join query (`200`)
- `GET /students/department-summary` — JPQL `GROUP BY` count & average marks (`200`)
- `POST /students` — create student with address, department, and optional course IDs (`201`, `400`, `404`, `409`)
- `PUT /students/{id}` — update student, address, department, and courses (`200`, `400`, `404`, `409`). **`courseIds` semantics**: `null`/omitted preserves existing enrollments; empty list `[]` clears all enrollments; non-empty list replaces enrollments with the specified courses.
- `DELETE /students/{id}` — delete student and orphan-remove its `Address` (`204`, `404`)
- `POST /students/{studentId}/courses/{courseId}` — enroll student in course (`200`, `404`)
- `GET /departments`, `POST /departments`, `GET /departments/{id}/students` — department management & One-to-Many lookup
- `GET /courses`, `POST /courses` — course catalog management

## 6. Database Configuration & How to Run
Configure MySQL 8 (`studentdb_advanced`) using environment variables (never hardcode passwords):
```powershell
$env:DB_URL = "jdbc:mysql://localhost:3306/studentdb_advanced?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "<your-mysql-password>"
cd D:\WTN-FullStack-Practice\Backend\03-jpa-advanced
mvn spring-boot:run
```
If port `8080` is occupied on the host, pass `--server.port=8081`. Verify schema & joins in MySQL with [04-verify-studentdb-advanced.sql](file:///D:/WTN-FullStack-Practice/Backend/database/04-verify-studentdb-advanced.sql).

## 7. How to Run Tests & Verified Results
```powershell
mvn -o clean test
```
- **Build & Test Result (`mvn -o clean test`, `test` profile on H2 in MySQL mode)**: **16 tests run, 0 failures, 0 errors, 0 skipped** — `BUILD SUCCESS`
  - `StudentAdvancedControllerTest` (`@WebMvcTest`): **3 passed**
  - `StudentAdvancedIntegrationTest` (`@SpringBootTest` + MockMvc): **4 passed**
  - `StudentAdvancedServiceTest` (JUnit 5 + Mockito): **6 passed**
  - `StudentRepositoryTest` (`@DataJpaTest`): **3 passed**

## 8. Known Limitations & Verification Status
- **Status: PARTIALLY VERIFIED**
- Automated compilation, unit tests, repository persistence tests, relationship cascade/`orphanRemoval` tests, and MockMvc integration tests are **fully verified** against H2 (`test` profile).
- **Live MySQL 8 verification is BLOCKED** in this environment because `DB_USERNAME` / `DB_PASSWORD` are not configured and `mysql -u root` without a password returns `ERROR 1045 (28000): Access denied`.
