# AutoCare – Vehicle Service Booking Management System

Production-style full-stack Vehicle Service Booking Management System built with **React.js (Vite + Tailwind CSS)**, **Java 21 + Spring Boot 3.3.5**, **Spring Security (JWT + Refresh Token Rotation)**, **Flyway**, and **MySQL 8**.

---

## Architecture & Endpoint Separation

### 1. Customer Module (Public – No Registration / No Login)
- `GET /api/public/vehicles/{vehicleNumber}` — Normalize plate number & look up existing vehicle.
- `GET /api/public/vehicles/{vehicleNumber}/history` — View complete past service bookings for a vehicle.
- `GET /api/public/services?vehicleType=CAR|BIKE` — List active services filtered by vehicle type.
- `GET /api/public/service-centers` — List active service centers.
- `POST /api/public/bookings` — Create a new booking (auto-creates vehicle if new, prevents overlapping active slots, generates unique reference).
- `GET /api/public/bookings/{bookingReference}/status` — Live status, assigned mechanic, timings, and audit timeline.

### 2. Admin Authentication Module (`/api/admin/auth/*`)
- `POST /api/admin/auth/login` — Authenticate with username or email + password (BCrypt + sliding-window rate limit).
- `POST /api/admin/auth/refresh` — Rotate refresh token (revokes entire token family on reuse detection).
- `POST /api/admin/auth/logout` — Revoke refresh token family.
- `GET /api/admin/auth/profile` — Fetch authenticated admin profile (never returns password hashes).
- `POST /api/admin/auth/change-password` — Verify current password, update BCrypt hash, revoke active refresh tokens.

### 3. Admin Protected Module (`ROLE_ADMIN` JWT Required)
- `GET /api/admin/dashboard` — Live operational statistics & paid revenue.
- `GET /api/admin/bookings` — Search by `vehicleNumber`, filter by `date` and `status`.
- `GET /api/admin/bookings/{id}` — Full booking details, timings, mechanic, invoice, and audit history.
- `PATCH /api/admin/bookings/{id}/confirm` | `reject` | `receive` | `start` | `progress` | `complete` | `ready-for-delivery` | `deliver` | `cancel`
- `GET /api/admin/vehicles`, `GET /api/admin/vehicles/{vehicleNumber}`, `GET /api/admin/vehicles/{vehicleNumber}/history`
- `POST/GET/PUT/DELETE /api/admin/services`
- `POST/GET/PUT /api/admin/mechanics` & `POST /api/admin/bookings/{id}/assign-mechanic`
- `POST /api/admin/bookings/{id}/invoice`, `GET /api/admin/invoices`, `GET /api/admin/invoices/{id}`, `POST /api/admin/invoices/{id}/pay`
- `GET /api/admin/history`, `GET /api/admin/history/vehicles/{vehicleNumber}`

---

## Database Schema (Flyway Migrations)
Located in `backend/src/main/resources/db/migration/`:
1. `V1__init_schema.sql` — `admins`, `vehicles`, `service_centers`, `services`, `mechanics`, `service_bookings`, `booking_services`, `mechanic_assignments`, `service_history`, `invoices`, `payments`, `notifications`.
2. `V2__seed_initial_data.sql` — Non-sensitive seed catalog for service centers, services, and mechanics.
3. `V3__add_refresh_tokens.sql` — `refresh_tokens` table supporting rotation and family revocation.

> **Initial Admin Bootstrap:** Admin credentials are **never** hardcoded in source code or SQL. Configure `AUTOCARE_ADMIN_USERNAME`, `AUTOCARE_ADMIN_EMAIL`, and `AUTOCARE_ADMIN_PASSWORD` in your environment before launching the backend.

---

## Running Locally

### Option A: With MySQL 8 (Recommended)
1. Set environment variables (see `backend/.env.example`):
   ```powershell
   $env:DB_URL="jdbc:mysql://localhost:3306/autocare_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
   $env:DB_USERNAME="root"
   $env:DB_PASSWORD="your_mysql_password"
   $env:AUTOCARE_ADMIN_USERNAME="admin"
   $env:AUTOCARE_ADMIN_EMAIL="admin@autocare.local"
   $env:AUTOCARE_ADMIN_PASSWORD="StrongPassword@2026"
   ```
2. Start Backend:
   ```powershell
   cd backend
   mvn spring-boot:run
   ```
3. Start Frontend:
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
   Open `http://localhost:5173` (Customer Portal) or `http://localhost:5173/admin/login` (Admin Console).

### Option B: Quick Local Standalone Mode (No Local MySQL Required)
Runs Flyway migrations against an embedded H2 database in `MYSQL` compatibility mode:
```powershell
cd backend
$env:AUTOCARE_ADMIN_USERNAME="admin"
$env:AUTOCARE_ADMIN_EMAIL="admin@autocare.local"
$env:AUTOCARE_ADMIN_PASSWORD="StrongPassword@2026"
mvn spring-boot:run "-Dspring-boot.run.profiles=dev"
```

### Option C: Docker Compose (MySQL 8 + Spring Boot + Nginx React)
```bash
docker compose up --build
```
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8080`

---

## API Request & Response Examples

### Create Public Booking (`POST /api/public/bookings`)
Request:
```json
{
  "vehicleNumber": "mh-12 ab 1234",
  "vehicleType": "CAR",
  "brand": "Honda",
  "model": "City",
  "manufactureYear": 2022,
  "color": "White",
  "customerName": "Amit Patel",
  "customerContact": "+91-9876543210",
  "serviceCenterId": 1,
  "serviceIds": [1, 7],
  "bookingDate": "2026-12-10",
  "expectedDropoffAt": "2026-12-10T09:30:00",
  "expectedPickupAt": "2026-12-10T17:00:00",
  "notes": "Check brake pads"
}
```
Response (`201 Created`):
```json
{
  "id": 1,
  "bookingReference": "AC-20261206-8K4M2P",
  "vehicle": {
    "id": 1,
    "vehicleNumber": "MH12AB1234",
    "vehicleType": "CAR",
    "brand": "Honda",
    "model": "City"
  },
  "status": "PENDING",
  "estimatedTotal": 4398.00
}
```

### Admin Login (`POST /api/admin/auth/login`)
Request:
```json
{
  "usernameOrEmail": "admin@autocare.local",
  "password": "StrongPassword@2026"
}
```
Response (`200 OK`):
```json
{
  "accessToken": "<jwt-access-token>",
  "refreshToken": "<opaque-refresh-token>",
  "tokenType": "Bearer",
  "expiresInMs": 900000,
  "admin": {
    "id": 1,
    "username": "admin",
    "email": "admin@autocare.local",
    "fullName": "AutoCare Chief Admin",
    "role": "ADMIN",
    "active": true
  }
}
```
