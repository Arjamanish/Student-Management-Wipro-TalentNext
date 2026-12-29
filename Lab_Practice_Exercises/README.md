# StudentHub — Academic Administration Portal

### Wipro TalentNext | Full-Stack Development Project

StudentHub is a full-stack academic administration platform designed to simplify student information management, course administration, academic performance tracking, and institutional reporting.

Built with **Java 21, Spring Boot, Spring Cloud, React 19, and Angular 22**, the project combines a microservices-based backend with modern web interfaces. It also implements the Wipro TalentNext Full-Stack Development syllabus through a collection of structured, independently developed modules.

---

## Application Preview

A visual overview of the StudentHub academic administration workspace.

| Advisor Authentication | Dashboard & Interactive Analytics |
| :--------------------: | :-------------------------------: |
|                        |                                   |
|  **Student Directory** |       **Course Management**       |
|                        |                                   |
|  **Academic Reports**  |  **Responsive Mobile Workspace**  |
|                        |                                   |

Additional screenshots covering student profiles, registration, departments, enrollments, advisor accounts, responsive navigation, and infrastructure are available in [`docs/screenshots/`](docs/screenshots/).

---

## Main Features

### 1. Advisor Authentication & Gateway Authorization

Implemented through a dedicated Advisor Authentication Service and Spring Cloud API Gateway, with shared authentication support across React and Angular.

- Public student-facing read access without a mandatory login.
- Advisor sign-in and self-service registration.
- BCrypt password hashing using `BCryptPasswordEncoder`.
- Cryptographically generated 256-bit session tokens.
- SHA-256 digest storage for session tokens.
- HttpOnly and SameSite=Lax session cookies.
- Double-submit CSRF protection using `SH_CSRF_TOKEN` and `X-CSRF-TOKEN`.
- Trusted Origin validation and explicit credentialed CORS configuration.
- Server-side session verification, revocation, and password-change invalidation.
- Role-based authorization for privileged operations.
- Public registration restricted to `ACADEMIC_ADVISOR`.
- Administrator-only advisor role management.
- Gateway enforcement of authentication, CSRF, Origin, and course-deletion role requirements for mutating academic requests.

Both frontend applications share the same backend advisor session and CSRF authentication flow.

### 2. Advisor Dashboard & Interactive Analytics

- Backend-driven KPI cards for students, courses, departments, enrollments, and academic performance.
- Average marks and students requiring academic attention.
- Interactive department-wise performance chart.
- Academic standing distribution with cohort filtering.
- Course enrollment and score comparison.
- Live date and time display.

### 3. Student Management & Academic Profiles

- Student registration, editing, profile viewing, and deletion.
- Searchable, filterable, sortable, and paginated directory.
- Student profile pages.
- Academic records and course transcript information.
- OpenFeign-based aggregation of related academic information.

### 4. Courses, Departments & Enrollments

- Course catalog and course creation.
- Enrolled student rosters.
- Department-wise academic summaries.
- Student-course relationship management.
- Academic marks entry.
- Course enrollment and performance tracking.

### 5. Academic Performance & Reporting

- Student performance leaderboard.
- Pass-threshold monitoring.
- Academic intervention queue.
- Filterable performance reports.
- CSV report export.
- Department and course performance insights.

---

## System Architecture

StudentHub follows a service-oriented microservices architecture. The frontend applications communicate with backend services through a centralized API Gateway, while Eureka supports service discovery and OpenFeign facilitates inter-service communication.

### Architecture Diagram

```mermaid
flowchart LR
    React["ReactJS Portal"] --> GW["Spring Cloud API Gateway"]
    Angular["Angular Portal"] --> GW

    React --> AUTH["Advisor Authentication Service"]
    Angular --> AUTH
    GW -.->|"Session Verification"| AUTH

    GW --> SS["Student Service"]
    GW --> CS["Course Service"]
    GW --> MS["Marks Service"]

    MS -->|"OpenFeign"| SS
    MS -->|"OpenFeign"| CS

    SS -.-> EUREKA["Eureka Discovery Server"]
    CS -.-> EUREKA
    MS -.-> EUREKA
    GW -.-> EUREKA
```

### Architectural Components

| Component            | Responsibility                                   |
| -------------------- | ------------------------------------------------ |
| React Application    | Primary academic administration interface        |
| Angular Application  | Secondary frontend implementation                |
| API Gateway          | Centralized API routing and security enforcement |
| Student Service      | Student information and academic records         |
| Course Service       | Course and enrollment management                 |
| Marks Service        | Academic performance records                     |
| Advisor Auth Service | Advisor identity and session management          |
| Eureka Server        | Microservice registration and discovery          |
| OpenFeign            | Inter-service communication                      |
| Resilience4J         | Circuit breaking and fallback mechanisms         |
| Apache Kafka         | Event-driven messaging                           |

---

## Technology Stack

| Layer                 | Technologies                                                                |
| --------------------- | --------------------------------------------------------------------------- |
| Programming Languages | Java 21, TypeScript 6, JavaScript                                           |
| Backend Framework     | Spring Boot 3.4.1, Spring Web                                               |
| Persistence           | Spring Data JPA, Hibernate 6, MySQL, H2                                     |
| Spring Cloud          | Spring Cloud 2024.0.0, Netflix Eureka, API Gateway, OpenFeign, LoadBalancer |
| Resilience            | Resilience4J 2.2.0                                                          |
| Messaging             | Apache Kafka, Spring Kafka                                                  |
| API Documentation     | Springdoc OpenAPI 2.8.4                                                     |
| Primary Frontend      | React 19, Vite 6, React Router 7, Context API, Axios                        |
| Secondary Frontend    | Angular 22, TypeScript 6, Angular Material 22                               |
| Frontend Testing      | Vitest, React Testing Library                                               |
| Backend Testing       | JUnit 5, Mockito, MockMvc, JPA Tests, Embedded Kafka                        |
| Development Tools     | Maven 3.9+, npm 11+, Git, Docker Compose, Postman                           |

---

## Wipro TalentNext Syllabus Coverage

The repository contains structured implementations covering the backend and frontend learning modules.

### Backend Development

| Module | Implementation                                      |
| :----: | --------------------------------------------------- |
|   01   | Spring REST Fundamentals                            |
|   02   | Spring Data JPA                                     |
|   03   | Advanced JPA, Relationships, Pagination and Sorting |
|   04   | Exception Handling and Bean Validation              |
|   05   | Unit Testing and Mocking                            |
|   06   | OpenAPI and Swagger Documentation                   |
|   07   | Monolithic Architecture                             |
|  08–10 | Microservices Architecture                          |
|   11   | Resilience4J                                        |
|   12   | Kafka and Event-Driven Architecture                 |
|   13   | Generative AI Backend Evaluation                    |

### Frontend Development

**ReactJS — Modules 01–09**

- Components and JSX.
- State management and hooks.
- Routing and navigation.
- Forms and validation.
- API integration.
- Application development.

**Angular and TypeScript — Modules 01–10**

- TypeScript fundamentals.
- Components and templates.
- Services and dependency injection.
- Routing and navigation.
- Reactive and template-driven forms.
- HTTP communication.
- Angular Material.

The syllabus exercises are retained as independently organized learning modules alongside the integrated StudentHub application.

---

## Repository Structure

```text
Student-Management-Wipro-TalentNext/
│
├── Backend/
│   ├── 01-spring-rest-fundamentals/
│   ├── 02-spring-data-jpa/
│   ├── 03-jpa-advanced/
│   ├── 04-exception-handling-validation/
│   ├── 05-testing-mocking/
│   ├── 06-openapi-swagger/
│   ├── 07-monolithic-architecture/
│   ├── 08-microservices/
│   ├── 11-resilience4j/
│   ├── 12-kafka-event-driven/
│   ├── 13-genai-backend-evaluation/
│   ├── advisor-auth-service/
│   ├── database/
│   ├── postman/
│   ├── BACKEND-PROGRESS.md
│   └── README.md
│
├── Frontend/
│   ├── ReactJS/
│   ├── Angular-TypeScript/
│   └── README.md
│
├── docs/
│   └── screenshots/
│
├── .gitignore
└── README.md
```

---

## Security & Engineering Practices

Security, separation of responsibilities, and maintainability are considered throughout the application.

- BCrypt-based password hashing.
- Cryptographically secure session token generation.
- SHA-256 session digest storage.
- HttpOnly session cookies.
- Double-submit CSRF protection.
- Trusted-Origin validation.
- Explicit credentialed CORS configuration.
- Server-side session revocation.
- Role-based authorization.
- Gateway-level protection of mutating academic API requests.
- Separation of frontend, gateway, and backend service responsibilities.
- Automated backend and frontend testing.

### Security Considerations & Known Limitations

**Session persistence:** The local advisor authentication configuration uses an in-memory H2 database. Advisor accounts and sessions are not preserved across service restarts. Persistent database configuration is required for durable deployment.

**Microservice boundaries:** The API Gateway is the intended security boundary. Individual Student, Course, and Marks service ports remain accessible during local development for independent syllabus exercises. These services must be restricted to a private network in a production environment.

**Production security:** Public production deployment requires HTTPS, secure cookies, persistent database storage, production secrets, explicit allowed origins, and private service networking.

**Frontend feature parity:** React contains additional analytics visualizations, departmental drill-downs, and CSV reporting features. Angular provides the shared advisor authentication flow and its own academic portal functionality, but does not currently implement every React-specific enhancement.

**External dependencies:** Live MySQL execution for selected modules requires local database credentials. External Kafka execution requires Docker infrastructure; automated Kafka tests use Embedded Kafka.

---

## Testing & Verification

The project includes automated testing across backend services, syllabus modules, and frontend applications.

\<details> \<summary>\<strong>View automated test results\</strong>\</summary>

### Backend

| Component              | Verification                                               | Result                       |
| ---------------------- | ---------------------------------------------------------- | ---------------------------- |
| Advisor Auth Service   | Authentication, sessions, CSRF, Origin, role authorization | 14 passed                    |
| API Gateway            | Routing, authentication enforcement, CSRF and RBAC         | 6 passed                     |
| Core Microservices     | Student, Course and Marks service tests                    | 3 passed                     |
| Backend Module 3       | JPA relationships, pagination, sorting and CRUD            | 16 passed                    |
| Prior Syllabus Modules | Maven verification across 14 syllabus projects             | Build success in prior audit |

### Frontend

| Component                | Verification           | Result                                             |
| ------------------------ | ---------------------- | -------------------------------------------------- |
| React Portal             | Vitest test suites     | 4/4 passed                                         |
| React Production Build   | Vite build             | Successful                                         |
| Angular Portal           | Application tests      | 7/7 passed                                         |
| Angular TypeScript       | TypeScript compilation | No errors                                          |
| Angular Production Build | Angular build          | Successful, with a non-fatal bundle budget warning |

Backend module-specific verification details are maintained in [`Backend/BACKEND-PROGRESS.md`](Backend/BACKEND-PROGRESS.md).

\</details>

---

## Project Documentation & Resources

| Resource                                               | Description                                           |
| ------------------------------------------------------ | ----------------------------------------------------- |
| [Backend Documentation](Backend/README.md)             | Backend modules, services, and implementation details |
| [Frontend Documentation](Frontend/README.md)           | React and Angular applications                        |
| [Backend Progress Ledger](Backend/BACKEND-PROGRESS.md) | Backend module verification records                   |
| [Application Screenshots](docs/screenshots/)           | Desktop, mobile, and infrastructure evidence          |
| [Postman Collection](Backend/postman/)                 | API testing resources                                 |

For prerequisites, environment configuration, database preparation, and local execution instructions, refer to the backend and frontend documentation.

Sensitive credentials and environment-specific configuration must be supplied locally and must never be committed to the repository.

---

## Project Information

| Attribute    | Details                                                                                                  |
| ------------ | -------------------------------------------------------------------------------------------------------- |
| Project      | StudentHub — Academic Administration Portal                                                              |
| Program      | Wipro TalentNext Full-Stack Development                                                                  |
| Backend      | Java 21, Spring Boot, Spring Cloud                                                                       |
| Frontend     | React 19, Angular 22                                                                                     |
| Architecture | Microservices, API Gateway, Service Discovery                                                            |
| Repository   | [WTN_Phase2_2300032668 (`Lab_Practice_Exercises/`)](https://github.com/Arjamanish/WTN_Phase2_2300032668/tree/main/Lab_Practice_Exercises) |

---

*StudentHub — Bringing student records, academic administration, and performance insights together in one platform.*
