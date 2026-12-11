# myLMS — Project Rules

## Layout & Deployment
- Root: `myLMS` with single `Vagrantfile` (libvirt, `lms-net`).
- `lms-frontend/` → Ubuntu 24.04 + Nginx (`192.168.56.10`), provisioned by `scripts/provision-frontend.sh`.
- `lms-backend/` → CentOS 9 Stream (`192.168.56.11`), provisioned by `scripts/provision-backend.sh`.

## Tech Stacks (exact)
- Frontend (`lms-frontend/package.json`): React 19.3.1, React DOM 19.3.1, TypeScript ~7.0.2, Vite 8.4.0, Redux Toolkit 2.15.0, React Redux 9.3.1, React Router DOM 7.18.7; lint `oxlint`, build `tsc -b && vite build`.
- Backend (`lms-backend/pom.xml`): Java 25, Spring Boot 4.2.0, Maven wrapper; Spring WebMVC, Data JPA, Security, Validation, Flyway, H2, H2 console, springdoc OpenAPI 3.2.1.

## Backend Rules
- All REST controllers return `ResponseEntity<...>`.
- Business errors throw `ResourceNotFoundException` or `BusinessRuleException`; `GlobalExceptionHandler` returns `ApiError`.
- Auth: stateless HMAC-SHA256 bearer token (not JWT), `TokenService`/`HmacTokenService` + `BearerTokenFilter`.
- H2 + Flyway (`ddl-auto: validate`); schema changes via new `Vn__*.sql` only. **Never modify `V2__seed_initial_data.sql` password hashes unless explicitly asked.**

## Frontend Rules
- All API calls go through `src/api/client.ts` (`apiFetch`); 401 (non-login) triggers auto-logout.
- Redux Toolkit typed hooks: `useAppDispatch.withTypes<AppDispatch>()` / `useAppSelector.withTypes<RootState>()`.
- Preserve Tokyo Night dark theme in `src/index.css`.

## Agent Rules (strict)
- Read ONLY files directly related to the requested task; never scan unrelated directories.
- Before editing frontend forms/payloads, check the backend DTO/entity contract first; then update only targeted frontend files.
- Keep edits minimal. Never modify `Vagrantfile` or unrelated files/features unless explicitly requested.
- Work in one app directory at a time; verify with backend `./mvnw test` or frontend `npm run lint && npm run build` as applicable.
