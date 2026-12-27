# Module 8 — Angular Routing and REST Integration

## 1. Exercise Objective
Implement `/home`, `/students`, `/students/:id`, and `/add-student` routes with `RouterLink`, `RouterOutlet`, `ActivatedRoute`, and `HttpClient`, with loading and error handling connected to the Spring Boot backend (`environment.apiBaseUrl`).

## 2. API Base URL Configuration
- Default URL in [environment.ts](file:///D:/WTN-FullStack-Practice/Frontend/Angular-TypeScript/src/environments/environment.ts): `http://localhost:8080/api/students`.
- When running API Gateway on an alternate port (e.g., `--GATEWAY_PORT=18080`) or `student-service` directly (`8081`), either update `apiBaseUrl` in `src/environments/environment.ts` or set a runtime override in browser DevTools without rebuilding:
  ```js
  localStorage.setItem('studenthub.apiBaseUrl', 'http://localhost:18080/api/students');
  ```

## 3. Files Implemented
- [student-list-page.component.ts](file:///D:/WTN-FullStack-Practice/Frontend/Angular-TypeScript/08-routing-api-integration/student-list-page.component.ts)
- [student-detail-page.component.ts](file:///D:/WTN-FullStack-Practice/Frontend/Angular-TypeScript/08-routing-api-integration/student-detail-page.component.ts)
- [app.routes.ts](file:///D:/WTN-FullStack-Practice/Frontend/Angular-TypeScript/src/app/app.routes.ts)
