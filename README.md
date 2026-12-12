# myLMS (Library Management System)

A simple full-stack Library Management System with a React frontend and a Spring Boot backend.

## Project Structure

- `lms-frontend/` — React + TypeScript + Vite SPA (served by Nginx in VM/prod setup)
- `lms-backend/` — Spring Boot REST API (H2 + Flyway)
- `Vagrantfile` + `scripts/` — local 2-VM deployment (libvirt)
- `k8s/` — Kubernetes manifests

## Tech Stack

**Frontend (`lms-frontend/`)**
- React 19, TypeScript, Vite
- Redux Toolkit + React Redux
- React Router
- Oxlint

**Backend (`lms-backend/`)**
- Java 25, Spring Boot 4.2.0 (Maven wrapper)
- Spring WebMVC, Security, Validation, Data JPA
- H2 database + Flyway migrations
- springdoc OpenAPI (Swagger UI)

## Prerequisites

### Local development
- JDK 25
- Node.js + npm (Node 22+ recommended)
- Git (optional)

### Vagrant VM deployment (optional)
- Vagrant
- libvirt provider

## Option 1: Run Locally (Development)

### 1. Start the backend

```bash
cd lms-backend
./mvnw spring-boot:run
```

Backend runs at: `http://localhost:8080`

Useful URLs:
- API base: `http://localhost:8080/api`
- Swagger UI: `http://localhost:8080/swagger-ui.html`
- H2 Console: `http://localhost:8080/h2-console`

H2 console settings (default local config):
- JDBC URL: `jdbc:h2:file:./data/lmsdb`
- User: `sa`
- Password: *(empty)*

### 2. Start the frontend

Open a new terminal:

```bash
cd lms-frontend
npm ci
npm run dev
```

Frontend runs at: `http://localhost:5173`

The frontend dev env (`.env.development`) is configured with:

```env
VITE_API_BASE_URL=http://localhost:8080
```

## Option 2: Run with Vagrant (2 VMs)

From the project root (`myLMS/`):

```bash
vagrant up
```

This provisions:
- `frontend` VM (Ubuntu 24.04, Nginx) at `192.168.56.10`
- `backend` VM (CentOS 9 Stream, Spring Boot service) at `192.168.56.11`

Notes:
- Frontend is served via Nginx (HTTPS, self-signed cert) and proxies `/api/` to the backend.
- Backend runs as a `systemd` service (`lms-backend.service`) on port `8080`.

Useful checks:

```bash
vagrant ssh backend -c "systemctl status lms-backend --no-pager"
```

## Default Login

- Username: `admin`
- Password: `ChangeMe@123`

(Seeded by backend bootstrap/Flyway data.)

## Main Features

- Staff login (HMAC bearer-token auth)
- Books catalog (list/add/update, category + ISBN)
- Loans/circulation (issue/return loans)
- Users management (admin-only)

## Build / Test

### Backend

```bash
cd lms-backend
./mvnw test
./mvnw package
```

### Frontend

```bash
cd lms-frontend
npm run lint
npm run build
```

## Configuration Notes

- Backend local config: `lms-backend/src/main/resources/application.yaml`
- Backend prod config (VM): `lms-backend/src/main/resources/application-prod.yaml`
- Frontend API base URL: `VITE_API_BASE_URL` (`.env.development` / `.env.production`)
- CORS is configured for local frontend origins (`localhost:5173`, `localhost:3000`) and VM frontend origin.

## Troubleshooting

- If frontend cannot reach backend locally, make sure backend is running on `http://localhost:8080`.
- If login fails, confirm you are using the default seeded credentials above.
- The backend uses a file-based H2 DB (`lms-backend/data/lmsdb`); schema is managed by Flyway migrations.
- In case login credentials don't work, try regenerating BCrypted credentials using temp/HashGeneratorMain.java and update password_hash in users table
