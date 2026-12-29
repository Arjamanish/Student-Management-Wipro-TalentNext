# StudentHub Database Scripts

SQL scripts for setting up and verifying the `studentdb` MySQL 8 schema used across Modules 2–7 (and microservice schemas in Module 8+).

## Setup Commands (MySQL CLI)

```powershell
mysql -u root -p < 01-create-studentdb.sql
mysql -u root -p < 02-seed-studenthub.sql
mysql -u root -p < 03-verify-studentdb.sql
```

## Environment Variables (PowerShell)

```powershell
$env:DB_URL = "jdbc:mysql://localhost:3306/studentdb?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "<your-mysql-password>"
```
