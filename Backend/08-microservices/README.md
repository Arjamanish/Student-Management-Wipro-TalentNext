# Modules 8–10 — Microservices, Eureka Discovery, OpenFeign & API Gateway

## 1. Exercise Objective
Decompose the StudentHub monolith into independent Spring Boot microservices with Eureka Service Discovery, OpenFeign + Spring Cloud LoadBalancer inter-service communication, and Spring Cloud Gateway routing.

## 2. Architecture Overview

```mermaid
flowchart LR
    Client["Client / Frontend"] --> GW["API Gateway (:8080)"]
    GW -->|/api/students/**| SS["Student Service (:8081)"]
    GW -->|/api/courses/**| CS["Course Service (:8082)"]
    GW -->|/api/marks/**| MS["Marks Service (:8083)"]
    MS -->|OpenFeign + LoadBalancer| SS
    MS -->|OpenFeign + LoadBalancer| CS
    SS -.->|Register| Eureka["Eureka Server (:8761)"]
    CS -.->|Register| Eureka
    MS -.->|Register| Eureka
    GW -.->|Discover| Eureka
```

## 3. Services Implemented
1. `eureka-server` (Port `8761`) — Netflix Eureka Registry (`http://localhost:8761`)
2. `student-service` (Port `8081`) — `/api/students/**`
3. `course-service` (Port `8082`) — `/api/courses/**`
4. `marks-service` (Port `8083`) — `/api/marks/**` + OpenFeign clients (`StudentClient`, `CourseClient`)
5. `api-gateway` (Port `8080`, override via `GATEWAY_PORT`) — Discovery-based routing (`lb://student-service`, `lb://course-service`, `lb://marks-service`)

## 4. Direct Service Access vs Gateway Access

| Target | Direct Service URL | API Gateway URL |
|---|---|---|
| Students | `http://localhost:8081/api/students` | `http://localhost:8080/api/students` |
| Courses | `http://localhost:8082/api/courses` | `http://localhost:8080/api/courses` |
| Marks Details (Feign) | `http://localhost:8083/api/marks/student/1/details` | `http://localhost:8080/api/marks/student/1/details` |

## 5. How to Run (Start in Order)
```powershell
# Terminal 1 - Eureka Server
cd D:\WTN-FullStack-Practice\Backend\08-microservices\eureka-server; mvn spring-boot:run

# Terminal 2 - Student Service (8081)
cd D:\WTN-FullStack-Practice\Backend\08-microservices\student-service; mvn spring-boot:run

# Terminal 3 - Course Service (8082)
cd D:\WTN-FullStack-Practice\Backend\08-microservices\course-service; mvn spring-boot:run

# Terminal 4 - Marks Service (8083)
cd D:\WTN-FullStack-Practice\Backend\08-microservices\marks-service; mvn spring-boot:run

# Terminal 5 - API Gateway (8080)
cd D:\WTN-FullStack-Practice\Backend\08-microservices\api-gateway; mvn spring-boot:run
```
- Eureka Dashboard: `http://localhost:8761`

## 6. How to Test
Run unit & integration tests inside each service folder:
```powershell
mvn test
```

## 7. Verified Test & Live Integration Results
- Unit/Integration `mvn test` passed for all 5 services (`eureka-server`, `student-service`, `course-service`, `marks-service`, `api-gateway`).
- Live multi-process integration check verified:
  - Eureka Server (`8761`) registered `API-GATEWAY`, `STUDENT-SERVICE (8081)`, `COURSE-SERVICE (8082)`, `MARKS-SERVICE (8083)` all `UP`.
  - API Gateway discovery routing verified for `/api/students`, `/api/courses`, `/api/marks/student/1/details`, CORS preflight (`OPTIONS` -> `200`, `Access-Control-Allow-Origin: *`), search (`?q=Aarav`), full CRUD (`POST`/`PUT`/`DELETE`), and duplicate email handling (`409 Conflict`).
  - OpenFeign + Spring Cloud LoadBalancer verified live (`marks-service` aggregated `student-service` + `course-service`).
