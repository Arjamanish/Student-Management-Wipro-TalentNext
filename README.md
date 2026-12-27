# StudentHub — Wipro TalentNext Full-Stack Hands-on Lab Implementation

Complete implementation of the **Wipro TalentNext Full-Stack Hands-on Lab Assignment** using a unified **StudentHub (Student Management)** domain across **Spring Boot / Spring Cloud**, **ReactJS (Vite)**, and **Angular / TypeScript**.

## Assignment Scope

Covers all three syllabus tracks independently (no separate capstone project included):
1. **Backend Hands-on Lab** (`Backend/` — Modules 1–13)
2. **ReactJS Hands-on Lab** (`Frontend/ReactJS/` — Modules 1–9)
3. **TypeScript & Angular Hands-on Lab** (`Frontend/Angular-TypeScript/` — Modules 1–10)

## Repository Structure

```text
Student-Management-Wipro-TalentNext/
├── Backend/
│   ├── 01-spring-rest-fundamentals/
│   ├── 02-spring-data-jpa/
│   ├── 03-jpa-advanced/
│   ├── 04-exception-handling-validation/
│   ├── 05-testing-mocking/
│   ├── 06-openapi-swagger/
│   ├── 07-monolithic-architecture/
│   ├── 08-microservices/
│   │   ├── api-gateway/
│   │   ├── course-service/
│   │   ├── eureka-server/
│   │   ├── marks-service/
│   │   └── student-service/
│   ├── 11-resilience4j/
│   ├── 12-kafka-event-driven/
│   ├── 13-genai-backend-evaluation/
│   ├── database/
│   ├── postman/
│   ├── BACKEND-PROGRESS.md
│   └── README.md
├── Frontend/
│   ├── ReactJS/
│   │   ├── 01-project-setup/ ... 09-rest-api-integration/
│   │   └── README.md
│   ├── Angular-TypeScript/
│   │   ├── 01-typescript-fundamentals/ ... 10-angular-material/
│   │   └── README.md
│   └── README.md
├── README.md
└── .gitignore
```

## Technologies Used

- **Backend**: Java 21, Spring Boot 3.4.1, Spring Web, Spring Data JPA, MySQL Connector/J, H2 (test), Bean Validation, JUnit 5, Mockito, Springdoc OpenAPI 2.8.4, Spring Cloud 2024.0.0 (Eureka, Gateway, OpenFeign, LoadBalancer), Resilience4J 2.2.0, Spring Kafka
- **Frontend (ReactJS)**: React 19, Vite 6, JavaScript, React Router 7, Context API, Axios, Vitest, Node.js `http`/`fs`/Streams/Buffers
- **Frontend (Angular-TypeScript)**: TypeScript 6, Angular 22, Angular CLI 22.3.2, Angular Material 22, Reactive & Template-Driven Forms, `HttpClient`, Vitest

## Prerequisites

- Java 21+ & Maven 3.9+
- Node.js 24+ & npm 11+
- MySQL 8.0+ (for Modules 2–4 persistence)
- Docker Desktop (optional, for running external Apache Kafka in Module 12)

## Installation & How to Run

### 1. Database Setup (MySQL 8)
```powershell
mysql -u root -p < Backend\database\01-create-studentdb.sql
mysql -u root -p < Backend\database\02-seed-studenthub.sql
mysql -u root -p < Backend\database\03-verify-studentdb.sql
```
Set credentials via environment variables (never commit passwords):
```powershell
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "<your-mysql-password>"
```

### 2. Backend (Single Modules & Microservices)
Run any standalone module (e.g. Module 1, 2, 4, 6, 7, 11, 12):
```powershell
cd Backend\01-spring-rest-fundamentals
mvn spring-boot:run
```
Or run the **Microservices Stack** (Modules 8–10) in 5 terminals in order:
1. `Backend\08-microservices\eureka-server` (`8761`)
2. `Backend\08-microservices\student-service` (`8081`)
3. `Backend\08-microservices\course-service` (`8082`)
4. `Backend\08-microservices\marks-service` (`8083`)
5. `Backend\08-microservices\api-gateway` (`8080`)

### 3. Kafka Setup (Module 12)
```powershell
cd Backend\12-kafka-event-driven
docker compose up -d
mvn spring-boot:run
```

### 4. ReactJS Frontend
```powershell
cd Frontend\ReactJS
npm install
copy .env.example .env
npm run dev
```
Runs on `http://localhost:5173`. Standalone Node.js HTTP server: `npm run node-server` (`http://localhost:4000/api/students`).

### 5. Angular & TypeScript Frontend
```powershell
cd Frontend\Angular-TypeScript
npm install
npm start
```
Runs on `http://localhost:4200`.

## Key URLs & Tools

- **Eureka Dashboard**: `http://localhost:8761`
- **Swagger UI (Module 6)**: `http://localhost:8080/swagger-ui.html` (OpenAPI spec: `/v3/api-docs`)
- **API Gateway**: `http://localhost:8080/api/students`, `/api/courses`, `/api/marks/student/1/details`
- **Postman Collection**: [StudentHub-Wipro-TalentNext.postman_collection.json](file:///D:/WTN-FullStack-Practice/Backend/postman/StudentHub-Wipro-TalentNext.postman_collection.json)

## Testing Instructions

- **Backend**: Run `mvn test` inside any module or microservice folder.
- **ReactJS**: `cd Frontend\ReactJS && npm test && npm run build`
- **Angular**: `cd Frontend\Angular-TypeScript && npm test && npm run build`

## API Integration Instructions

Start `eureka-server` (`8761`), `student-service` (`8081`), and `api-gateway` (`8080`) — or `student-service` directly with `VITE_API_BASE_URL=http://localhost:8081/api/students` — then launch either React (`http://localhost:5173/api-students`) or Angular (`http://localhost:4200/students` & `/material-dashboard`) for full Create/Read/Update/Delete operations.

## Exercise Completion Checklist

- [x] **Backend Modules 1, 5, 6, 7, 8–10, 11, 12 (EmbeddedKafka), 13** — Implemented & verified ([BACKEND-PROGRESS.md](file:///D:/WTN-FullStack-Practice/Backend/BACKEND-PROGRESS.md))
- [ ] **Backend Modules 2–4 (Live MySQL)** & **Module 12 (Docker Kafka)** — Automated H2/EmbeddedKafka tests pass; live external MySQL/Docker verification requires local credentials / starting Docker Desktop
- [x] **ReactJS Modules 1–9** — Implemented, built, and verified (8/8 Vitest tests + live Node.js HTTP server)
- [x] **Angular & TypeScript Modules 1–10** — Implemented, built, and verified (6/6 Vitest tests + `ng build`)
