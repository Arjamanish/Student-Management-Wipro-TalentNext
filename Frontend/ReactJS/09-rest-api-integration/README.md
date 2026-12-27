# Module 9 — React REST API Integration

## 1. Exercise Objective
Connect the ReactJS frontend to the StudentHub Spring Boot REST API (`student-service` or `api-gateway`) via Axios and `VITE_API_BASE_URL` environment configuration, supporting Create, Read, Update, Delete, Search, loading states, error handling, success banners, and empty states.

## 2. Configuration (Default vs Alternate Gateway Port)
- Default URL: `http://localhost:8080/api/students` (Spring Cloud API Gateway).
- If port `8080` is occupied and the Gateway runs on `--GATEWAY_PORT=18080` (or calling `student-service` directly on `8081`), copy `.env.example` to `.env` and set:
  ```env
  VITE_API_BASE_URL=http://localhost:18080/api/students
  ```

## 3. Files Implemented
- [studentApi.js](file:///D:/WTN-FullStack-Practice/Frontend/ReactJS/09-rest-api-integration/studentApi.js)
- [StudentRestIntegration.jsx](file:///D:/WTN-FullStack-Practice/Frontend/ReactJS/09-rest-api-integration/StudentRestIntegration.jsx)
- [.env.example](file:///D:/WTN-FullStack-Practice/Frontend/ReactJS/.env.example)
