# Module 8 — Nested Routing and Node.js

## 1. Exercise Objective
Implement nested and dynamic routing in React Router (`/nested-students/:studentId`) and build a standalone Node.js HTTP server demonstrating modules, npm, `Buffer`, `Stream` (`fs.createReadStream`), and `fs` returning student JSON.

## 2. Files Implemented
- [NestedRoutingDemo.jsx](file:///D:/WTN-FullStack-Practice/Frontend/ReactJS/08-nested-routing-nodejs/NestedRoutingDemo.jsx)
- [server.js](file:///D:/WTN-FullStack-Practice/Frontend/ReactJS/08-nested-routing-nodejs/node-server/server.js)
- [studentFormatter.js](file:///D:/WTN-FullStack-Practice/Frontend/ReactJS/08-nested-routing-nodejs/node-server/studentFormatter.js)
- [students.json](file:///D:/WTN-FullStack-Practice/Frontend/ReactJS/08-nested-routing-nodejs/node-server/students.json)

## 3. How to Run Node.js HTTP Server
```powershell
cd D:\WTN-FullStack-Practice\Frontend\ReactJS
npm run node-server
```
Endpoints:
- `GET http://localhost:4000/api/students` (Buffer + `fs.promises.readFile`)
- `GET http://localhost:4000/api/students/stream` (`fs.createReadStream` pipe)
- `GET http://localhost:4000/api/students/101`
