# StudentHub — Frontend Hands-on Lab Exercises

Contains two independently runnable frontend applications for the **Wipro TalentNext Full-Stack Hands-on Lab Assignment**:

1. **[ReactJS](file:///D:/WTN-FullStack-Practice/Frontend/ReactJS/README.md)** (`Frontend/ReactJS/`) — React 19 + Vite + JavaScript + Node.js HTTP server (Modules 1–9)
   - Run: `cd Frontend/ReactJS && npm install && npm run dev` (`http://localhost:5173`)
   - Test: `npm test` (4/4 test suites passed)
   - Build: `npm run build` (`452.23 kB` JS bundle)
   - Node.js Server (Module 8): `npm run node-server` (`http://localhost:4000/api/students`)

2. **[Angular-TypeScript](file:///D:/WTN-FullStack-Practice/Frontend/Angular-TypeScript/README.md)** (`Frontend/Angular-TypeScript/`) — TypeScript + Angular 22 + Angular Material (Modules 1–10)
   - Run: `cd Frontend/Angular-TypeScript && npm install && npm start` (`http://localhost:4200`)
   - Test: `npm test` (6/6 Vitest unit tests passed)
   - Build: `npm run build`

## Backend API & Advisor Authentication Integration
Both frontends default to `http://localhost:8080/api/students` (Spring Cloud API Gateway from `Backend/08-microservices/api-gateway`). React also integrates with `Backend/advisor-auth-service` (`http://localhost:8085/api/auth`) using `HttpOnly` cookie sessions (`SH_ADVISOR_SESSION`). If host port `8080` is occupied and the Gateway is started with `--GATEWAY_PORT=18080` (or calling `student-service` directly on `8081`):
- **ReactJS**: copy `Frontend/ReactJS/.env.example` to `.env` and set `VITE_API_BASE_URL=http://localhost:18080/api/students` (plus `VITE_AUTH_BASE_URL=http://localhost:8085/api/auth`)
- **Angular**: edit `apiBaseUrl` in [environment.ts](file:///D:/WTN-FullStack-Practice/Frontend/Angular-TypeScript/src/environments/environment.ts) or set `localStorage.setItem('studenthub.apiBaseUrl', 'http://localhost:18080/api/students')` in the browser.
