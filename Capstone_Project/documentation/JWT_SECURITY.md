# JWT Security & Role-Based Authorization (RBAC)

## 1. Authentication Flow
1. Passwords are never stored in plaintext—`UserService` hashes all passwords using **BCrypt** (`PasswordEncoderConfig`).
2. On `/api/auth/register`, new accounts are assigned the `CUSTOMER` role (persisted in `users` and `roles`/`user_roles`).
3. On `/api/auth/login`, `AuthenticationManager` verifies credentials and `JwtService` issues an HS256 JWT signed with `JWT_SECRET` (minimum 32 bytes, 10-hour expiration) containing:
   - `sub`: user email
   - `role`: `CUSTOMER` or `ADMIN`
   - `userId`: numeric user ID

## 2. Two-Layer Enforcement (Gateway + Microservices)
- **Gateway (`JwtValidationFilter`)**: Rejects missing/invalid/expired tokens on protected routes with `401 Unauthorized` JSON and propagates `X-User-Email`, `X-User-Role`, and `X-User-Id`.
- **Microservices (`JwtAuthFilter` + `SecurityConfig`)**: Every service independently validates the `Bearer` token, configures `ROLE_ADMIN` or `ROLE_CUSTOMER` authorities, and enables `@EnableMethodSecurity` (`@PreAuthorize("hasRole('ADMIN')")`).

## 3. IDOR (Insecure Direct Object Reference) Prevention
All customer-scoped controllers (`CartController`, `WishlistController`, `ReviewController`, `OrderController`, `PaymentController`, `DeliveryController`, `NotificationController`) call `JwtAuthFilter.isOwnerOrAdmin(auth, requestedUserId)`. Any `CUSTOMER` attempting to access or mutate another customer's `userId` or resource receives `403 Forbidden`.

## 4. Standardized Error Responses
All services implement `@RestControllerAdvice` (`GlobalExceptionHandler`) returning consistent JSON `{ timestamp, status, error, message, fieldErrors }` for `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, and `409 Conflict` without leaking stack traces or secrets.
