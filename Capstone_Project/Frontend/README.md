# Northstar Commerce — Frontend Storefront & Admin Console

React 19 + TypeScript client application for the **Online Shopping & E-Commerce Platform** capstone project.

## Run Locally

```powershell
# Default API Gateway (http://localhost:8080)
npm install
npm start

# Or custom API Gateway port (e.g. demo mode on :8090)
$env:REACT_APP_API_URL = "http://localhost:8090"
npm start
```

## Test & Build

```powershell
npx tsc --noEmit
set CI=true && npm test -- --watchAll=false
npm run build
```
