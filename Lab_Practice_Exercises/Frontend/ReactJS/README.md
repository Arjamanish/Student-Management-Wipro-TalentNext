# StudentHub — ReactJS Hands-on Lab (Modules 1–9)

Independently runnable React 19 + Vite application implementing all 9 Wipro TalentNext ReactJS lab modules.

## Modules
1. [01-project-setup](file:///D:/WTN-FullStack-Practice/Frontend/ReactJS/01-project-setup/README.md) — Vite setup, `package.json`, `Welcome`
2. [02-components-jsx](file:///D:/WTN-FullStack-Practice/Frontend/ReactJS/02-components-jsx/README.md) — `Header`, `Footer`, `StudentList`, `StudentCard`, `StudentDetails`
3. [03-props-state](file:///D:/WTN-FullStack-Practice/Frontend/ReactJS/03-props-state/README.md) — Props, Counter, Marks Calculator, Search
4. [04-events-refs-lifecycle](file:///D:/WTN-FullStack-Practice/Frontend/ReactJS/04-events-refs-lifecycle/README.md) — Events, `useRef`, Class Lifecycle vs `useEffect`
5. [05-forms-validation](file:///D:/WTN-FullStack-Practice/Frontend/ReactJS/05-forms-validation/README.md) — Controlled/Uncontrolled forms & validation
6. [06-hoc-render-props](file:///D:/WTN-FullStack-Practice/Frontend/ReactJS/06-hoc-render-props/README.md) — `withLogger` HOC & Render Props
7. [07-context-router](file:///D:/WTN-FullStack-Practice/Frontend/ReactJS/07-context-router/README.md) — Context API (`AuthContext`) & Protected Routes
8. [08-nested-routing-nodejs](file:///D:/WTN-FullStack-Practice/Frontend/ReactJS/08-nested-routing-nodejs/README.md) — Nested/Dynamic Routing & Node.js HTTP Server (Buffers, Streams, `fs`)
9. [09-rest-api-integration](file:///D:/WTN-FullStack-Practice/Frontend/ReactJS/09-rest-api-integration/README.md) — Axios integration with Spring Boot backend via `VITE_API_BASE_URL`

## Run & Test
```powershell
cd D:\WTN-FullStack-Practice\Frontend\ReactJS
npm install
npm test
npm run build
npm run dev
```

## Verified Results
- `npm test`: **4 tests passed (4)** (`src/App.test.jsx` covering advisor auth guard & login/logout, live Dashboard analytics & interactive standing filter, Student Directory CRUD & Student Profile route, Courses, Departments, Enrollments, Academic Performance, Reports, Account Settings, plus preserved syllabus Modules 1–9)
- `npm run build`: **Vite production build succeeded** (`dist/assets/index-*.js`)
- `npm run node-server`: Verified live `GET /api/students`, `GET /api/students/stream`, and `GET /api/students/101`
