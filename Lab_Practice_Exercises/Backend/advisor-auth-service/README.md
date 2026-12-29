# StudentHub Advisor Authentication Service

Isolated Spring Boot service providing server-side advisor account authentication and session management for the StudentHub portal on port `8085`.

## Implemented Capabilities
- `BCryptPasswordEncoder` (`strength = 10`) password hashing — plaintext passwords are never stored or returned.
- Cryptographic 256-bit session tokens stored as SHA-256 digests (`advisor_sessions.token_hash`) and issued via `HttpOnly`, `SameSite=Lax` cookies (`SH_ADVISOR_SESSION`).
- Optional local dev advisor seeding when `ADVISOR_SEED_PASSWORD` is provided in the environment; open self-service advisor registration (`POST /api/auth/register`) also works without seeded accounts.

## Endpoints
- `POST /api/auth/login` — Authenticate with email/password (+ optional `rememberMe`)
- `POST /api/auth/register` — Create an `ACADEMIC_ADVISOR` account and open session
- `GET /api/auth/session` — Validate active `SH_ADVISOR_SESSION` cookie (`200` profile / `401`)
- `POST /api/auth/logout` — Revoke server-side session and clear cookie
- `PUT /api/auth/profile` — Update signed-in advisor's full name and department
- `POST /api/auth/change-password` — Verify current password via BCrypt and update hash

## Run & Test
```powershell
cd D:\WTN-FullStack-Practice\Backend\advisor-auth-service
mvn -o clean test
mvn -o spring-boot:run
```
