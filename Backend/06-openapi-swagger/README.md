# Module 6 — OpenAPI and Swagger

## 1. Exercise Objective
Document the StudentHub REST API using Springdoc OpenAPI 3 and expose interactive Swagger UI documentation for `GET`, `POST`, `PUT`, and `DELETE` endpoints.

## 2. Concepts Covered
- `@OpenAPIDefinition`, `@Tag`, `@Operation`, `@ApiResponses`, `@Parameter`, `@Schema`, `@ExampleObject`
- OpenAPI 3 JSON specification at `/v3/api-docs`
- Interactive Swagger UI at `/swagger-ui.html`

## 3. Files Implemented
- [pom.xml](file:///D:/WTN-FullStack-Practice/Backend/06-openapi-swagger/pom.xml)
- [application.properties](file:///D:/WTN-FullStack-Practice/Backend/06-openapi-swagger/src/main/resources/application.properties)
- [StudentHubOpenApiApplication.java](file:///D:/WTN-FullStack-Practice/Backend/06-openapi-swagger/src/main/java/com/studenthub/openapi/StudentHubOpenApiApplication.java)
- [Student.java](file:///D:/WTN-FullStack-Practice/Backend/06-openapi-swagger/src/main/java/com/studenthub/openapi/model/Student.java)
- [StudentService.java](file:///D:/WTN-FullStack-Practice/Backend/06-openapi-swagger/src/main/java/com/studenthub/openapi/service/StudentService.java)
- [StudentController.java](file:///D:/WTN-FullStack-Practice/Backend/06-openapi-swagger/src/main/java/com/studenthub/openapi/controller/StudentController.java)
- [OpenApiDocumentationTest.java](file:///D:/WTN-FullStack-Practice/Backend/06-openapi-swagger/src/test/java/com/studenthub/openapi/OpenApiDocumentationTest.java)

## 4. How to Run & Swagger UI Access
```powershell
cd D:\WTN-FullStack-Practice\Backend\06-openapi-swagger
mvn spring-boot:run
```
- Swagger UI: `http://localhost:8080/swagger-ui.html`
- OpenAPI JSON Spec: `http://localhost:8080/v3/api-docs`

## 5. Expected Output
Swagger UI lists the `Student Management` endpoints with parameter descriptions, example payloads, and HTTP status codes (`200`, `201`, `204`, `400`, `404`).

## 6. How to Test
```powershell
mvn test
```

## 7. Verified Test Results
- `mvn test`: **1 test run, 0 failures, 0 errors, 0 skipped** (`OpenApiDocumentationTest` verifying `/v3/api-docs` and `/swagger-ui/index.html`) — `BUILD SUCCESS`.
