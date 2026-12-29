# Module 1 — Project Setup (Vite + ReactJS)

## 1. Exercise Objective
Set up the **StudentHub** ReactJS application using Vite (replacing deprecated Create React App), explain the project structure (`package.json`, `src/`, `public/`), and create the `Welcome` component displaying student information.

## 2. Node.js, npm & Project Structure Explanation
- **Node.js & npm**: Node.js 24+ and npm 11+ provide the JavaScript runtime and package manager (`npm install`, `npm run dev`, `npm run build`).
- **`package.json`**: Declares project metadata, dependencies (`react`, `react-dom`, `react-router-dom`, `axios`), devDependencies (`vite`, `vitest`), and npm scripts (`dev`, `build`, `test`, `node-server`).
- **`src/`**: Application source code (`main.jsx` mounts `<App />` into `#root`, `App.jsx` coordinates routes and layout, `styles.css` defines shared styles).
- **`public/`**: Static assets served verbatim from `/` (e.g., `studenthub-badge.svg`).

## 3. Files Implemented
- [package.json](file:///D:/WTN-FullStack-Practice/Frontend/ReactJS/package.json)
- [vite.config.js](file:///D:/WTN-FullStack-Practice/Frontend/ReactJS/vite.config.js)
- [index.html](file:///D:/WTN-FullStack-Practice/Frontend/ReactJS/index.html)
- [main.jsx](file:///D:/WTN-FullStack-Practice/Frontend/ReactJS/src/main.jsx)
- [App.jsx](file:///D:/WTN-FullStack-Practice/Frontend/ReactJS/src/App.jsx)
- [Welcome.jsx](file:///D:/WTN-FullStack-Practice/Frontend/ReactJS/01-project-setup/Welcome.jsx)

## 4. How to Run & Test
```powershell
cd D:\WTN-FullStack-Practice\Frontend\ReactJS
npm install
npm run dev
npm test
```

## 5. Expected Output
Visiting `http://localhost:5173/` renders the `Welcome` card with the StudentHub emblem, student name, roll number, and program track.
