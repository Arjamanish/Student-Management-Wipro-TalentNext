# Module 7 — Services and Dependency Injection

## 1. Exercise Objective
Centralize StudentHub data and HTTP CRUD operations inside `StudentService` (`getStudents`, `getStudentById`, `addStudent`, `updateStudent`, `deleteStudent`) and inject it via Angular Dependency Injection (`@Injectable({ providedIn: 'root' })`).

## 2. How Dependency Injection Works in Angular
1. `@Injectable({ providedIn: 'root' })` registers `StudentService` as a singleton provider in the root environment injector.
2. Components declare `private readonly studentService = inject(StudentService)` (or constructor injection) instead of instantiating `new StudentService(...)` manually.
3. Angular resolves `HttpClient` from `provideHttpClient()` in `app.config.ts` and injects it automatically, simplifying testing with `HttpTestingController` or spies.

## 3. Files Implemented
- [student.service.ts](file:///D:/WTN-FullStack-Practice/Frontend/Angular-TypeScript/07-services-di/student.service.ts)
