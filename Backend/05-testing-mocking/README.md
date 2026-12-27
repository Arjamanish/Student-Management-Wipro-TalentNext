# Module 5 — JUnit 5 and Mockito

## 1. Exercise Objective
Demonstrate unit testing of `StudentService` using JUnit 5 and Mockito (`@Mock`, `@InjectMocks`, `when()`, `thenReturn()`, `verify()`) alongside full REST integration tests using `MockMvc`.

## 2. Concepts Covered
- Unit testing with `@ExtendWith(MockitoExtension.class)`
- Mocking repository dependencies (`@Mock`, `@InjectMocks`)
- Stubbing and verification (`when().thenReturn()`, `verify()`, `never()`)
- Integration testing with `@SpringBootTest` + `@AutoConfigureMockMvc`

## 3. Files Implemented
- [pom.xml](file:///D:/WTN-FullStack-Practice/Backend/05-testing-mocking/pom.xml)
- [StudentService.java](file:///D:/WTN-FullStack-Practice/Backend/05-testing-mocking/src/main/java/com/studenthub/testing/service/StudentService.java)
- [StudentController.java](file:///D:/WTN-FullStack-Practice/Backend/05-testing-mocking/src/main/java/com/studenthub/testing/controller/StudentController.java)
- [StudentServiceTest.java](file:///D:/WTN-FullStack-Practice/Backend/05-testing-mocking/src/test/java/com/studenthub/testing/StudentServiceTest.java)
- [StudentControllerIntegrationTest.java](file:///D:/WTN-FullStack-Practice/Backend/05-testing-mocking/src/test/java/com/studenthub/testing/StudentControllerIntegrationTest.java)

## 4. How to Run
```powershell
cd D:\WTN-FullStack-Practice\Backend\05-testing-mocking
mvn test
```

## 5. Expected Output
All 6 unit tests in `StudentServiceTest` and the `MockMvc` CRUD integration test in `StudentControllerIntegrationTest` pass with zero failures.

## 6. How to Test
```powershell
mvn test
```

## 7. Verified Test Results
- `mvn -o test`: **7 tests run, 0 failures, 0 errors, 0 skipped** (6 Mockito unit tests in `StudentServiceTest` + 1 MockMvc integration test in `StudentControllerIntegrationTest`) — `BUILD SUCCESS`.
