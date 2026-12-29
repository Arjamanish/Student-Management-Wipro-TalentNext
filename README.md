# WTN_Phase2_2300032668 — Wipro TalentNext Full-Stack Portfolio

### Wipro TalentNext | Phase 2 Lab Practice Exercises & Capstone Project

This repository contains the complete **Wipro TalentNext Full-Stack Development (Phase 2)** submission for Roll Number **`2300032668`**, organized in the standard evaluation structure containing both the syllabus **Lab Practice Exercises** and the **E-Commerce Capstone Project**.

---

## Repository Structure

```text
WTN_Phase2_2300032668/
│
├── Lab_Practice_Exercises/              # StudentHub & Wipro TalentNext Syllabus Modules (Backend 01–13, ReactJS, Angular)
│   ├── Backend/                         # Spring REST, JPA, Security, Microservices, Resilience4j, Kafka, GenAI
│   ├── Frontend/                        # ReactJS & Angular-TypeScript applications
│   ├── docs/                            # Application screenshots & documentation
│   └── README.md                        # Complete StudentHub & Lab Exercises documentation
│
├── Capstone_Project/                    # Northstar Commerce — Online Shopping & E-Commerce Platform
│   ├── Frontend/                        # React 19 + TypeScript Storefront & Admin Operations Console
│   ├── Backend/                         # 10 Spring Boot 3 / Spring Cloud Microservices
│   ├── database/                        # MySQL 8 schema.sql, sample-data.sql & README
│   ├── documentation/                   # Audit, Architecture, DB, API, JWT, Kafka, Resilience4j, QA & Viva Docs
│   ├── infra/                           # MySQL Docker initialization SQL
│   ├── postman/                         # Postman API test collection
│   ├── scripts/                         # Local startup, demo & stop scripts
│   ├── docker-compose.yml               # Full MySQL 8 + Kafka + Microservices + Frontend orchestration
│   └── README.md                        # Complete E-Commerce Capstone documentation
│
├── .github/workflows/ci.yml             # CI workflow for backend Maven tests and frontend tests/build
├── .gitignore
└── README.md
```

---

## Submission Components

### 1. Lab Practice Exercises (`Lab_Practice_Exercises/`)

**StudentHub — Academic Administration Portal & Syllabus Labs** covering Wipro TalentNext Backend Modules `01–13` (`Spring REST`, `Spring Data JPA`, `Advanced JPA`, `Exception Handling & Validation`, `JUnit & Mockito`, `Swagger/OpenAPI`, `Monolith`, `Microservices + Eureka + API Gateway + OpenFeign`, `Resilience4j`, `Kafka`, `GenAI Evaluation`, `Advisor Auth Service`) and Frontend Modules (`ReactJS` + `Angular-TypeScript`).

- **[View Lab Practice Exercises README](Lab_Practice_Exercises/README.md)**
- **[Backend Modules (`01–13`)](Lab_Practice_Exercises/Backend/README.md)**
- **[Frontend Applications (`ReactJS` & `Angular-TypeScript`)](Lab_Practice_Exercises/Frontend/README.md)**

### 2. Capstone Project (`Capstone_Project/`)

**Northstar Commerce — Online Shopping & E-Commerce Platform**, an independent full-stack microservices platform featuring:

- **10 Spring Boot / Spring Cloud Services**: Discovery Server (`:8761`), API Gateway (`:8080`), Auth & User (`:8081`), Product/Category/Wishlist/Reviews (`:8082`), Cart (`:8083`), Order (`:8084`), Payment (`:8085`), Inventory (`:8086`), Delivery (`:8087`), and Notification (`:8088`).
- **Security & RBAC**: BCrypt hashing, `roles`/`user_roles`, HS256 JWT, `@PreAuthorize("hasRole('ADMIN')")`, and IDOR ownership verification.
- **Resilience & Event Streaming**: Resilience4j Circuit Breakers (`inventoryService`, `productService`) and 7 Apache Kafka topics with retry & SHA-256 deduplication.
- **Premium React 19 + TypeScript UI**: Deep Navy / Royal Blue / Teal storefront, multi-image product details & reviews, promo-enabled checkout, 5-stage delivery tracker, and 9-tab Admin Operations Console.

- **[View Capstone Project README](Capstone_Project/README.md)**
- **[Capstone Documentation Suite](Capstone_Project/documentation/PROJECT_OVERVIEW.md)**
- **[Postman Collection](Capstone_Project/postman/ecommerce-platform.postman_collection.json)**

---

## Automated Verification Summary

<details>
<summary><strong>View verification results across Capstone Project & Lab Practice Exercises</strong></summary>

### Capstone Project (`Capstone_Project/`)

| Component | Verification | Result |
| :--- | :--- | :--- |
| Backend Microservices (`10 modules`) | `mvn -f Capstone_Project/Backend/pom.xml test` | **15/15 passed** |
| Frontend TypeScript | `tsc --noEmit` | **0 errors** |
| Frontend React Tests | Jest + React Testing Library | **4/4 passed** |
| Frontend Production Build | `npm run build` | **Compiled successfully** |

### Lab Practice Exercises (`Lab_Practice_Exercises/`)

| Component | Verification | Result |
| :--- | :--- | :--- |
| Backend Services & Syllabus Modules | Advisor Auth (`14`), Gateway (`6`), Microservices (`3`), JPA (`16`) | **Verified** |
| ReactJS & Angular Portals | React (`4/4`), Angular (`7/7`), Production Builds | **Verified** |

</details>

---

## Project Information

| Attribute | Details |
| :--- | :--- |
| Student / Author | Arja Manish |
| Roll Number | `2300032668` |
| Program | Wipro TalentNext Full-Stack Development (Phase 2) |
| Repository | [`WTN_Phase2_2300032668`](https://github.com/Arjamanish/WTN_Phase2_2300032668) |

---

*Wipro TalentNext Phase 2 Submission — Structured hands-on engineering labs and production-grade microservices capstone.*
