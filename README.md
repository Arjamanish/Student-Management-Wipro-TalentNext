# StudentHub — Academic Administration Portal & Wipro TalentNext Full-Stack Assignment

StudentHub is a full-stack academic administration platform built with **Spring Boot 3**, **Spring Cloud**, **React 19 (Vite)**, and **Angular 22 (TypeScript + Angular Material)**, implementing every module of the Wipro TalentNext Full-Stack syllabus alongside a production-style advisor workspace.

---

## Application Preview

| Advisor Sign-In & Session Auth | Dashboard & Interactive Analytics |
|---|---|
| ![Advisor Login](docs/screenshots/01-login-page.png) | ![Dashboard Overview](docs/screenshots/02-dashboard-overview.png) |

| Student Directory (Search, Filter, Sort, CRUD) | Course & Assessment Analytics |
|---|---|
| ![Student Directory](docs/screenshots/04-student-directory.png) | ![Course Management](docs/screenshots/07-course-management.png) |

| Academic Performance & Reports | Mobile Responsive Workspace |
|---|---|
| ![Reports Analytics](docs/screenshots/10-reports-analytics.png) | ![Mobile Dashboard](docs/screenshots/13-mobile-dashboard.png) |

---

## Main Features

- **Advisor Authentication & Gateway Authorization (`advisor-auth-service` + `api-gateway` + React & Angular):**
  - Open by default for students: visiting `http://localhost:5173/` (React) or `http://localhost:4200/` (Angular) loads the StudentHub Academic Overview with a live date/time clock, Students Directory, Courses, and read views without a forced login wall.
  - Clicking **Advisors Login** (header or sidebar) opens `/login` for institutional sign-in or self-service advisor registration backed by **BCrypt** password hashing (`BCryptPasswordEncoder`) and **256-bit cryptographic session tokens** stored as SHA-256 digests in `advisor_sessions`.
  - Public registration strictly enforces the standard `ACADEMIC_ADVISOR` role (client-supplied privileged roles return `403`). Administrators (`ADMINISTRATOR`) can manage advisor roles via `/api/auth/admin/advisors/**`.
  - Session tokens are transmitted via **`HttpOnly`, `SameSite=Lax`** cookies (`SH_ADVISOR_SESSION`, with configurable `COOKIE_SECURE=true` for HTTPS) paired with double-submit CSRF tokens (`SH_CSRF_TOKEN` + `X-CSRF-TOKEN` header) and strict trusted `Origin` validation across explicit credentialed CORS origins.
  - Changing an advisor's password revokes all prior active sessions for that account and rotates the active cookie; logout revokes the session server-side.
  - **API Gateway Enforcement:** `AdvisorGatewaySecurityFilter` permits open read requests (`GET` on `/api/students/**`, `/api/courses/**`, `/api/marks/**` and `/actuator/**`) while enforcing active session validation (`401`), CSRF/Origin validation (`403`), and role checks (`DELETE /api/courses/**` requires `DEPARTMENT_ADVISOR` or `ADMINISTRATOR`) on all mutating academic requests through the gateway.
  - Both React (`ProtectedRoute` on `/dashboard`, `/settings`) and Angular (`advisorAuthGuard` on `/add-student`, `/advisor-account`) share the same backend session and CSRF flow.
- **Advisor Dashboard & Interactive Analytics:**
  - Real-time KPI cards derived from backend microservices: Total Students, Active Courses, Departments, Total Enrollments, Average Marks, and Students Requiring Attention (`< 40%`).
  - Interactive department bar chart (hover tooltips + click-through to department filter), interactive Academic Standing donut chart (click-to-filter cohort), and Course Enrollment & Score comparison.
- **Student Management, Profiles & Course Transcripts:**
  - Searchable, filterable, sortable, paginated Student Directory with native modal dialogs for Registration, Editing, Quick Profile View, and Delete confirmation, plus dedicated `/api-students/:id` Student Profile routes displaying OpenFeign-aggregated course transcripts.
- **Courses, Departments, Enrollments & Reports:**
  - Full course catalog with creation (`POST /api/courses`) and enrolled student rosters, departmental performance summaries, enrollment score entry (`POST /api/marks`), pass-threshold intervention queue, and filterable leaderboard with CSV export.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Backend & Microservices** | Java 21, Spring Boot 3.4.1, Spring Web, Spring Data JPA, Hibernate 6, Bean Validation, Spring Security Crypto (`BCrypt`), Springdoc OpenAPI 2.8.4, MySQL Connector/J, H2 |
| **Spring Cloud & Messaging** | Spring Cloud 2024.0.0 (Netflix Eureka, API Gateway, OpenFeign, LoadBalancer), Resilience4J 2.2.0, Spring Kafka |
| **Primary Frontend (ReactJS)** | React 19, Vite 6, React Router 7, Context API, Axios, CSS Grid/Flexbox + Native `<dialog>`, Vitest & Testing Library |
| **Secondary Frontend (Angular)** | Angular 22, TypeScript 6, Angular Material 22, `HttpClient`, Reactive & Template-Driven Forms, Vitest |
| **Testing & Tooling** | JUnit 5, Mockito, MockMvc, `@DataJpaTest`, `@EmbeddedKafka`, Vitest, Maven 3.9+, npm 11+, Git, Docker Compose |

---

## Architecture Overview

```mermaid
flowchart LR
    React["ReactJS Advisor Portal (:5173)"] -->|"Credentialed + X-CSRF-TOKEN /api/*"| GW["Spring Cloud API Gateway (:8080 / :18080)"]
    React -->|"HttpOnly Session + CSRF /api/auth"| AUTH["Advisor Auth Service (:8085)"]
    Angular["Angular Portal (:4200)"] -->|"Credentialed + X-CSRF-TOKEN /api/*"| GW
    Angular -->|"HttpOnly Session + CSRF /api/auth"| AUTH
    GW -.->|"Verify SH_ADVISOR_SESSION on mutations"| AUTH
    GW -->|"/api/students/**"| SS["Student Service (:8081)"]
    GW -->|"/api/courses/**"| CS["Course Service (:8082)"]
    GW -->|"/api/marks/**"| MS["Marks Service (:8083)"]
    MS -->|"OpenFeign + LoadBalancer"| SS
    MS -->|"OpenFeign + LoadBalancer"| CS
    SS -.->|Register| EUREKA["Eureka Server (:8761)"]
    CS -.->|Register| EUREKA
    MS -.->|Register| EUREKA
    GW -.->|Discover| EUREKA
```

---

## Repository Structure

```text
Student-Management-Wipro-TalentNext/
├── Backend/
│   ├── 01-spring-rest-fundamentals/       # Module 1: In-memory Student REST API
│   ├── 02-spring-data-jpa/                # Module 2: Spring Data JPA + MySQL
│   ├── 03-jpa-advanced/                   # Module 3: Pagination, sorting, relationships, JPQL
│   ├── 04-exception-handling-validation/  # Module 4: Bean Validation & @ControllerAdvice
│   ├── 05-testing-mocking/                # Module 5: JUnit 5, Mockito & MockMvc
│   ├── 06-openapi-swagger/                # Module 6: Springdoc OpenAPI & Swagger UI
│   ├── 07-monolithic-architecture/        # Module 7: Unified monolith baseline
│   ├── 08-microservices/                  # Modules 8–10: Eureka, Student/Course/Marks services, API Gateway
│   ├── 11-resilience4j/                   # Module 11: Circuit Breaker & fallbacks
│   ├── 12-kafka-event-driven/             # Module 12: Kafka producer/consumer (student-events)
│   ├── 13-genai-backend-evaluation/       # Module 13: Prompt & backend verification case studies
│   ├── advisor-auth-service/              # Isolated Advisor Auth & BCrypt session microservice (:8085)
│   ├── database/                          # MySQL schema, seed, and verification SQL scripts
│   ├── postman/                           # Postman collection for API endpoints
│   ├── BACKEND-PROGRESS.md                # Backend verification ledger
│   └── README.md
├── Frontend/
│   ├── ReactJS/                           # React 19 + Vite Advisor Portal (preserves Modules 1–9)
│   ├── Angular-TypeScript/                # Angular 22 + Material Portal (preserves Modules 1–10)
│   └── README.md
├── docs/
│   └── screenshots/                       # Verified desktop, mobile & evidence screenshots
├── README.md
└── .gitignore
```

---

## Prerequisites, Setup & Running the Stack

### Prerequisites
- Java 21+ & Maven 3.9+
- Node.js 24+ & npm 11+
- MySQL 8.0+ (for Modules 2–4 persistence)
- Docker Desktop (optional, for external Apache Kafka in Module 12)

### Environment Configuration
Never commit database passwords or secrets. Copy `.env.example` / `application.properties.example` when overriding defaults:

```powershell
# Optional MySQL credentials (for Backend Modules 2–4)
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "<your-mysql-password>"

# Optional React endpoint overrides (if running API Gateway on :18080)
# Frontend/ReactJS/.env
VITE_API_BASE_URL=http://localhost:18080/api/students
VITE_AUTH_BASE_URL=http://localhost:8085/api/auth
```

### Database Setup (Modules 2–4)
In PowerShell, execute MySQL script redirection via `cmd /c`:
```powershell
cmd /c 'mysql -u root -p < "Backend\database\01-create-studentdb.sql"'
cmd /c 'mysql -u root -p < "Backend\database\02-seed-studenthub.sql"'
cmd /c 'mysql -u root -p < "Backend\database\03-verify-studentdb.sql"'
```

### Starting Backend Services
Start the core portal backend in separate terminals in order:
1. **Eureka Server (`8761`):** `cd Backend\08-microservices\eureka-server; mvn spring-boot:run`
2. **Student Service (`8081`):** `cd Backend\08-microservices\student-service; mvn spring-boot:run`
3. **Course Service (`8082`):** `cd Backend\08-microservices\course-service; mvn spring-boot:run`
4. **Marks Service (`8083`):** `cd Backend\08-microservices\marks-service; mvn spring-boot:run`
5. **API Gateway (`8080`, or `18080` if `8080` is occupied):** `cd Backend\08-microservices\api-gateway; $env:GATEWAY_PORT="18080"; mvn spring-boot:run`
6. **Advisor Auth Service (`8085`):** `cd Backend\advisor-auth-service; mvn spring-boot:run`

### Starting React & Angular Applications
```powershell
# ReactJS Advisor Portal (http://localhost:5173/)
cd Frontend\ReactJS
npm install
$env:VITE_API_BASE_URL = "http://localhost:18080/api/students"
npm run dev

# Angular Portal (http://localhost:4200/)
cd Frontend\Angular-TypeScript
npm install
npm start
```

### Key URLs
- **React Advisor Portal:** `http://localhost:5173/` (Sign-In at `/login`)
- **Angular Portal:** `http://localhost:4200/` (`/home`, `/students`, `/courses`, `/material-dashboard`, `/login`, `/advisor-account`)
- **Eureka Dashboard:** `http://localhost:8761/`
- **API Gateway:** `http://localhost:8080/` (or `http://localhost:18080/` when overridden via `GATEWAY_PORT`)
- **Swagger UI (Module 6 standalone):** `http://localhost:8080/swagger-ui.html` (or override with `--server.port=8086`)
- **Postman Collection:** [StudentHub-Wipro-TalentNext.postman_collection.json](Backend/postman/StudentHub-Wipro-TalentNext.postman_collection.json)

---

## Testing & Verification Summary

<details>
<summary>Automated test commands and latest verified results</summary>

| Component | Command | Result |
|---|---|---|
| **Advisor Auth Service (`advisor-auth-service`)** | `mvn -o clean test "-DforkCount=0"` | **14 passed, 0 failed** (`BUILD SUCCESS`) — BCrypt registration, duplicate email `409`, role escalation `403`, login/invalid/unknown `401`, session verification, expired/revoked `401`, password change session invalidation, admin role RBAC `403`/`200`, CSRF & Origin checks `403` |
| **API Gateway (`api-gateway`)** | `mvn -o clean test "-DforkCount=0"` | **6 passed, 0 failed** (`BUILD SUCCESS`) — Route definitions, public `GET` reads, unauthenticated & revoked mutation `401`, missing CSRF/untrusted Origin `403`, course delete RBAC `403`, `X-Advisor-*` header forwarding |
| **Core Microservices (`student-service`, `course-service`, `marks-service`)** | `mvn -o clean test "-DforkCount=0"` | **3 passed, 0 failed** (`1 + 1 + 1`, `BUILD SUCCESS`) — CRUD, validation, duplicate email conflict, OpenFeign marks aggregation |
| **Backend Module 3 (`03-jpa-advanced`, H2 `test` profile)** | `mvn -o clean test "-DforkCount=0"` | **16 passed, 0 failed** (`BUILD SUCCESS`) — Pagination, sorting validation (`400`), relationships, bidirectional Many-to-Many sync, `PUT` semantics |
| **All Prior Syllabus Modules (`01`–`12`)** | `mvn clean test` (per module baseline) | All 14 syllabus Maven projects built cleanly in prior audit (see [BACKEND-PROGRESS.md](Backend/BACKEND-PROGRESS.md)) |
| **ReactJS Portal (`Frontend/ReactJS`)** | `npm test && npm run build` | **4/4 test suites passed**, Vite production bundle built (`454.22 kB` JS, `13.16 kB` CSS) |
| **Angular Portal (`Frontend/Angular-TypeScript`)** | `npx tsc --noEmit && npm test && npm run build` | **7/7 tests passed**, zero TypeScript errors, Angular build succeeded (`864.19 kB` total initial bundle, non-fatal Material budget warning) |

</details>

---

## Security Considerations & Known Limitations

- **Entry-Point vs Internal Microservice Boundaries:** API Gateway (`:8080`/`:18080`) enforces active session cookies (`SH_ADVISOR_SESSION` verified against `:8085`), `X-CSRF-TOKEN`, trusted `Origin`, and course-delete role checks on mutating requests (`POST`/`PUT`/`PATCH`/`DELETE`), while keeping `GET` catalog/student reads open for the student portal. Individual microservice ports (`:8081` Student, `:8082` Course, `:8083` Marks) remain directly accessible on localhost for Wipro TalentNext syllabus module testing without a Gateway edge proxy.
- **Session Persistence & HTTPS:** Password credentials in `advisor-auth-service` use `BCryptPasswordEncoder` and session tokens are hashed with SHA-256 before storage, but in local development `advisor-auth-service` uses an in-memory H2 database (`jdbc:h2:mem:advisor_auth_db`) and defaults to HTTP cookies (`COOKIE_SECURE=false`). For HTTPS deployment, set `COOKIE_SECURE=true`, configure `ALLOWED_ORIGINS`, and back `advisor-auth-service` with a persistent RDBMS.
- **Angular Parity:** Both React (`http://localhost:5173`) and Angular (`http://localhost:4200`) support live clocks, **Advisors Login** (`/login`), route guards, shared session restoration, CSRF headers, and Advisor Account management; rich SVG analytics charts, departmental breakdown drill-downs, and CSV reports remain React-specific enhancements. If port `8080` is occupied on your machine and API Gateway runs on `18080`, set `localStorage.setItem('studenthub.apiBaseUrl', 'http://localhost:18080/api/students')` in the browser for Angular or start React with `VITE_API_BASE_URL=http://localhost:18080/api/students`.
- **Live MySQL & External Kafka:** Automated tests for Modules 2–4 and Module 12 pass against H2 (`test` profile) and `@EmbeddedKafka`; live MySQL 8 and Docker Desktop Kafka runs require local DB credentials / running Docker containers.

---

## Screenshots & Evidence Package

All verified desktop (`1440x900`) and mobile (`390x844`) screenshots stored in [`docs/screenshots/`](docs/screenshots/):
- **Core Portal:** `01-login-page.png`, `02-dashboard-overview.png`, `03-dashboard-analytics.png`, `04-student-directory.png`, `05-student-profile.png`, `06-add-student.png`, `07-course-management.png`, `08-department-overview.png`, `09-enrollments.png`, `10-reports-analytics.png`, `11-advisor-account.png`, `12-logout-confirmation.png`
- **Responsive Mobile:** `13-mobile-dashboard.png`, `14-mobile-navigation.png`, `15-mobile-student-directory.png`
- **Infrastructure & API Docs:** `19-microservices-status.png`, `20-swagger-api-documentation.png`
- *(Terminal CLI test summaries (`16`–`18`) are recorded directly in the verification table above from live `mvn`/`npm` execution rather than synthetic images.)*
