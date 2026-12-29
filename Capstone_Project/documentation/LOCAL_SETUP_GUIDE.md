# Local Setup Guide

## 1. Prerequisites
- **Java 21** (or Java 17+) & **Maven 3.9+**
- **Node.js 20+** & **npm**
- **Docker Desktop** (for full-stack MySQL 8 + Apache Kafka container setup), OR local **MySQL 8.0** + **Apache Kafka**

---

## 2. Option A — Full Docker Compose Stack (MySQL 8 + Kafka + All 10 Backend Services + React)

```powershell
docker compose up --build
```
- Initializes 8 MySQL schemas via [mysql-init.sql](infra/mysql-init.sql).
- Starts Apache Kafka (KRaft) on `localhost:9092`.
- Starts Eureka (`:8761`), all 8 Spring Boot microservices (`:8081`–`:8088`), API Gateway (`:8080`), and React frontend (`:3000`).

---

## 3. Option B — Local Windows Execution with MySQL 8

1. Run [schema.sql](database/schema.sql) and [sample-data.sql](database/sample-data.sql) in MySQL 8.0.
2. Start Kafka on `localhost:9092` (optional for basic HTTP flows; required for live async messaging).
3. Launch all services and frontend:
```powershell
.\scripts\start-all.ps1 -DbPassword "your_mysql_password"
```
Stop all local processes:
```powershell
.\scripts\stop-all.ps1
```

---

## 4. Option C — Instant Local Demo Mode (No MySQL/Docker Required)

Uses embedded H2 in-memory databases per microservice:
```powershell
.\scripts\start-all.ps1 -Demo -GatewayPort 8090
```

---

## 5. Seeded Accounts (Non-Production Demo Credentials)
- **Customer (`CUSTOMER`)**: `customer@goodgoods.local` / `Customer@1234`
- **Admin (`ADMIN`)**: `admin@goodgoods.local` / `Admin@1234`
