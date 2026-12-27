# Module 3 — Spring Data JPA Advanced Operations

## 1. Exercise Objective
Implement advanced JPA features on top of the StudentHub domain: pagination, sorting, department filtering, One-to-One, One-to-Many, Many-to-Many entity relationships, custom JPQL queries, and recursion-safe JSON serialization.

## 2. Concepts Covered
- `Pageable` & `Page<T>` pagination
- `Sort` by `studentName` and `marks`
- Department-based filtering
- `@OneToOne` (`Student` <-> `Address`)
- `@OneToMany` / `@ManyToOne` (`Department` <-> `Student`)
- `@ManyToMany` with `@JoinTable` (`Student` <-> `Course`)
- Custom `@Query` JPQL queries (`findTopPerformers`, `findStudentsByCourseCode`, `findDepartmentMarksSummary`)
- JSON cycle prevention with `@JsonManagedReference`, `@JsonBackReference`, `@JsonIgnore`, and `@JsonIgnoreProperties`

## 3. Files Implemented
- [pom.xml](file:///D:/WTN-FullStack-Practice/Backend/03-jpa-advanced/pom.xml)
- [Student.java](file:///D:/WTN-FullStack-Practice/Backend/03-jpa-advanced/src/main/java/com/studenthub/jpaadvanced/entity/Student.java), [Address.java](file:///D:/WTN-FullStack-Practice/Backend/03-jpa-advanced/src/main/java/com/studenthub/jpaadvanced/entity/Address.java), [Department.java](file:///D:/WTN-FullStack-Practice/Backend/03-jpa-advanced/src/main/java/com/studenthub/jpaadvanced/entity/Department.java), [Course.java](file:///D:/WTN-FullStack-Practice/Backend/03-jpa-advanced/src/main/java/com/studenthub/jpaadvanced/entity/Course.java)
- [StudentRepository.java](file:///D:/WTN-FullStack-Practice/Backend/03-jpa-advanced/src/main/java/com/studenthub/jpaadvanced/repository/StudentRepository.java), [DepartmentRepository.java](file:///D:/WTN-FullStack-Practice/Backend/03-jpa-advanced/src/main/java/com/studenthub/jpaadvanced/repository/DepartmentRepository.java), [CourseRepository.java](file:///D:/WTN-FullStack-Practice/Backend/03-jpa-advanced/src/main/java/com/studenthub/jpaadvanced/repository/CourseRepository.java)
- [StudentAdvancedService.java](file:///D:/WTN-FullStack-Practice/Backend/03-jpa-advanced/src/main/java/com/studenthub/jpaadvanced/service/StudentAdvancedService.java)
- [StudentAdvancedController.java](file:///D:/WTN-FullStack-Practice/Backend/03-jpa-advanced/src/main/java/com/studenthub/jpaadvanced/controller/StudentAdvancedController.java)
- [StudentAdvancedIntegrationTest.java](file:///D:/WTN-FullStack-Practice/Backend/03-jpa-advanced/src/test/java/com/studenthub/jpaadvanced/StudentAdvancedIntegrationTest.java)

## 4. How to Run
```powershell
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "<your-mysql-password>"
cd D:\WTN-FullStack-Practice\Backend\03-jpa-advanced
mvn spring-boot:run
```

## 5. Expected Output & Database Verification
- `GET /students?page=0&size=2&sortBy=studentName&direction=asc` returns paginated `Page<Student>` JSON.
- `GET /students?department=Computer Science&sortBy=marks&direction=desc` filters by department and sorts by marks.
- `GET /students/by-course/CS301` returns students enrolled in `CS301` via JPQL join.
- In MySQL `studentdb_advanced`, verify joined tables with:
  ```sql
  SHOW TABLES;
  SELECT s.student_name, a.city, d.department_name FROM students s
  JOIN addresses a ON s.address_id = a.address_id
  JOIN departments d ON s.department_id = d.department_id;
  ```

## 6. How to Test
```powershell
mvn test
```

## 7. Verified Test Results
- `mvn -o test` (H2 in MySQL compatibility mode): **3 tests run, 0 failures, 0 errors, 0 skipped** (`StudentAdvancedIntegrationTest`) — `BUILD SUCCESS`.
