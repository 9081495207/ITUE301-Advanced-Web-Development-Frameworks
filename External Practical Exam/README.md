# MediSlot Clinic Appointment Booking System (Set B)

**Course:** ITUE301 — Advanced Web Development Frameworks  
**Examination:** External Practical Examination (Set B)  
**Roll Number:** `24DIT027`

---

## Project Structure

```text
External Practical Exam/
├── backend/
│   ├── controllers/
│   │   ├── appointmentController.js # Booking, listing, cancellation, status transitions
│   │   ├── authController.js        # Registration (patient) & JWT login (1h)
│   │   └── doctorController.js      # Cached doctor list & availability toggle
│   ├── events/
│   │   └── appointmentEvents.js     # Custom EventEmitter subclass (shared instance)
│   ├── listeners/
│   │   └── reminderListener.js      # Async 2s simulated SMS reminder listener
│   ├── middleware/
│   │   ├── authGuard.js             # Bearer JWT verification -> req.user = { id, role }
│   │   ├── authorize.js             # Role-based access control (403 on mismatch)
│   │   ├── errorHandler.js          # Global Mongoose/JWT/HTTP JSON error mapper
│   │   ├── notFoundHandler.js       # 404 structured JSON handler
│   │   ├── requestLogger.js         # [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]
│   │   └── validateAppointment.js   # Pre-DB POST /appointments input validation
│   ├── models/
│   │   ├── Appointment.js           # Appointment schema + compound indexes
│   │   ├── Doctor.js                # Doctor schema (fee min 100 / max 5000)
│   │   └── User.js                  # User schema (10-digit phone, select: false password)
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   ├── utils/
│   │   └── cache.js                 # node-cache (60s TTL, key 'doctors:all')
│   ├── seed.js                      # Seeds 4 doctors (1 unavailable) + doctor & patient accounts
│   ├── server.js                    # Express entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx  # Presentational card with DD/MM/YYYY, status map, VIDEO tag
│   │   │   ├── NavBar.jsx           # React Router <Link> navigation
│   │   │   └── ProtectedRoute.jsx   # Auth & role route guard
│   │   ├── context/
│   │   │   └── AuthContext.jsx      # Global { user, token, role, login, logout }
│   │   ├── pages/
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── DoctorPanel.jsx      # Lazy-loaded with React.lazy + Suspense
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyAppointmentsPage.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .env.example
├── .gitignore
└── README.md
```

---

## 1. Environment Variables Setup

Create `.env` from `.env.example` (never commit `.env`):

```bash
cp .env.example .env
cp frontend/.env.example frontend/.env
```

Default `.env` values:

```env
PORT=5050
MONGO_URI=mongodb://127.0.0.1:27017/medislot_db
JWT_SECRET=your_super_secret_jwt_key_here
VITE_API_URL=http://localhost:5050/api/v1
```

---

## 2. MongoDB Setup & Seeding

1. Ensure MongoDB is running locally:
   ```bash
   mongod
   # Verify connection
   mongosh --eval "db.runCommand({ ping: 1 })"
   ```
2. Seed sample doctors (including 1 unavailable doctor) and initial patient/doctor user accounts:
   ```bash
   cd backend
   npm install
   npm run seed
   ```
   **Seeded Test Credentials:**
   - **Patient:** `patient@medislot.com` / `Patient@123`
   - **Doctor:** `doctor@medislot.com` / `Doctor@123` (created directly in MongoDB with `role: 'doctor'`)

---

## 3. Running Backend & Frontend

### Backend
```bash
cd backend
npm install
node server.js
# OR
npm start
```
Backend runs on `http://localhost:5050`.

### Frontend
```bash
cd frontend
npm install
npm run dev
# Or production build + preview:
npm run build
npm run preview
```
Frontend dev server runs on `http://localhost:5173`.

---

## 4. REST API Endpoints & Richardson Maturity Model

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register patient (`bcrypt`, `role` always `'patient'`) |
| `POST` | `/api/v1/auth/login` | Public | Verify password and issue 1h JWT (`{ id, role }`) |
| `GET` | `/api/v1/doctors` | Public | List doctors with fees (`node-cache` 60s TTL, `X-Cache`) |
| `PATCH` | `/api/v1/doctors/:id` | Doctor | Toggle `isAvailable` and invalidate `doctors:all` cache |
| `POST` | `/api/v1/appointments` | Patient | Validate slot, check clash, compute fee, emit reminder, return `201` |
| `GET` | `/api/v1/appointments/my` | Patient | List logged-in patient's appointments (sorted newest first, populated) |
| `GET` | `/api/v1/appointments` | Doctor / Admin | List clinic appointments for `DoctorPanel` status management |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner only | Cancel `booked` appointment (`403` if non-owner, `400` if not `booked`) |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Forward-only step transition (`booked -> checked-in -> in-consultation -> completed`) |

### Richardson Maturity Model
This API reaches **Level 2** of the Richardson Maturity Model. It models distinct resource-oriented URIs (`/api/v1/doctors`, `/api/v1/appointments`) and leverages proper HTTP verbs (`GET`, `POST`, `PATCH`) alongside semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without implementing Level 3 HATEOAS hypermedia links.

---

## 5. Task 2 — Lazy Loading Bundle Size Evidence

`DoctorPanel` is code-split using `React.lazy(() => import('./pages/DoctorPanel'))` wrapped in `<Suspense fallback={...}>`.

| Build State | Main JS Bundle | Main JS Size (Raw / Gzip) | Separate `DoctorPanel` Chunk |
| :--- | :--- | :--- | :--- |
| **Before** (Eager `import DoctorPanel`) | `dist/assets/index-Cw_SzPl1.js` | `186.41 kB` / `59.27 kB` | None (bundled into main JS) |
| **After** (`React.lazy` + `Suspense`) | `dist/assets/index-BteTUIOe.js` | `181.83 kB` / `58.61 kB` | `dist/assets/DoctorPanel-C6Cbqc5j.js` (`5.88 kB` / `2.14 kB`) |

---

## 6. Task 5(b) — `GET /api/v1/doctors` Cache Response-Time Evidence

Measured across 3 cache invalidation cycles (`PATCH /api/v1/doctors/:id` followed by `GET /api/v1/doctors` `MISS`, then immediate `GET /api/v1/doctors` `HIT`):

| Trial | `X-Cache: MISS` (MongoDB) | `X-Cache: HIT` (`node-cache`) |
| :--- | :--- | :--- |
| Request 1 | `2.12 ms` (server handler: `0.59 ms`) | `1.60 ms` (server handler: `0.09 ms`) |
| Request 2 | `2.10 ms` (server handler: `0.61 ms`) | `1.66 ms` (server handler: `0.09 ms`) |
| Request 3 | `1.99 ms` (server handler: `0.50 ms`) | `1.50 ms` (server handler: `0.06 ms`) |
| **Average** | **`2.07 ms`** (server: **`0.57 ms`**) | **`1.59 ms`** (server: **`0.08 ms`**) |

**Interpretation:** Cache `HIT` responses are consistently faster (dropping client round-trip from `2.07 ms` to `1.59 ms` and server-side processing from `0.57 ms` to `0.08 ms`) because `node-cache` serves the pre-serialized doctor array directly from RAM instead of querying MongoDB.

### Task 5(c) — Non-Blocking `EventEmitter` Console Log Evidence

```text
[REMINDER] start | 2026-12-08T09:18:55.473Z | MS1796721535472751 | Doctor: Dr. Aarav Mehta | 2026-12-31 11:30
[POST] /api/v1/appointments 201 2.14 ms
[REMINDER] done  | 2026-12-08T09:18:57.474Z | MS1796721535472751 | SMS reminder dispatched
```

---

## 7. Task 5(d) — Multi-Instance Scaling Analysis

1. **In-memory `node-cache`:** Each of the 3 backend instances stores its own isolated cache, so `PATCH /api/v1/doctors/:id` only invalidates one node and leaves the others serving stale availability; replace it with a shared **Redis** cache.
2. **In-process `EventEmitter`:** Events stay inside one Node process and pending 2-second reminders are lost on crash or restart; replace it with a durable distributed message queue such as **BullMQ (Redis)** or **RabbitMQ** with retries.
3. **Slot-clash check:** Concurrent `findOne` + `create` calls on different instances create a race condition allowing double-booking; add atomic database-level booking protection using a MongoDB **partial unique compound index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` where `status: { $ne: 'cancelled' }`.
4. **Stateless service design:** Externalizing cache and background jobs while enforcing uniqueness in MongoDB eliminates per-instance state so the load balancer can route any request to any instance safely.
