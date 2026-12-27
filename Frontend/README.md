# StudentHub — Frontend Hands-on Lab Exercises

Contains two independently runnable frontend applications for the **Wipro TalentNext Full-Stack Hands-on Lab Assignment**:

1. **[ReactJS](file:///D:/WTN-FullStack-Practice/Frontend/ReactJS/README.md)** (`Frontend/ReactJS/`) — React 19 + Vite + JavaScript + Node.js HTTP server (Modules 1–9)
   - Run: `cd Frontend/ReactJS && npm install && npm run dev` (`http://localhost:5173`)
   - Test: `npm test` (8/8 Vitest tests passed)
   - Build: `npm run build`
   - Node.js Server (Module 8): `npm run node-server` (`http://localhost:4000/api/students`)

2. **[Angular-TypeScript](file:///D:/WTN-FullStack-Practice/Frontend/Angular-TypeScript/README.md)** (`Frontend/Angular-TypeScript/`) — TypeScript + Angular 22 + Angular Material (Modules 1–10)
   - Run: `cd Frontend/Angular-TypeScript && npm install && npm start` (`http://localhost:4200`)
   - Test: `npm test` (6/6 Vitest unit tests passed)
   - Build: `npm run build`

## Backend API Integration
Both frontends default to `http://localhost:8080/api/students` (Spring Cloud API Gateway from `Backend/08-microservices/api-gateway`, or override to `http://localhost:8081/api/students` for direct `student-service` access).
- ReactJS config: [Frontend/ReactJS/.env.example](file:///D:/WTN-FullStack-Practice/Frontend/ReactJS/.env.example) (`VITE_API_BASE_URL`)
- Angular config: [environment.ts](file:///D:/WTN-FullStack-Practice/Frontend/Angular-TypeScript/src/environments/environment.ts) (`apiBaseUrl`)
