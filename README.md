# ITUE301 — Advanced Web Development Frameworks

Coursework, practical assignments, documentation, and exam projects for **ITUE301: Advanced Web Development Frameworks** (Roll No: `24DIT027`).

---

## Repository Structure

```text
ITUE301-Advanced-Web-Development-Frameworks/
├── .github/
│   └── workflows/
│       └── ci.yml                  # GitHub Actions CI pipeline (Practical 12)
├── External Practical Exam/        # MediSlot — Clinic Appointment Booking System (Set B)
├── Internal Practical Exam-1/      # MedCare Plus — Hospital Appointment System (Set A)
├── Practical Files/                # Practical lab reports (.docx & .pdf)
├── Practicals/                     # Practicals 1–13 source code & READMEs
├── Practical List.pdf              # Official course practical list
├── .gitignore
└── README.md
```

---

## Practicals (1 – 13)

| # | Topic | Folder | Documentation |
| :--- | :--- | :--- | :--- |
| 1 | Portfolio Component Architecture & CSS Design System | [Practical1](./Practicals/Practical1) | [README](./Practicals/Practical1/README.md) |
| 2 | Interactive SPA, State Management (`useState`) & Routing | [Practical2](./Practicals/Practical2) | [README](./Practicals/Practical2/README.md) |
| 3 | Asynchronous REST API Integration (`useEffect`, Spinner, Error Handling) | [Practical3](./Practicals/Practical3) | [README](./Practicals/Practical3/README.md) |
| 4 | Express REST API Task Manager & Custom Middleware Pipeline | [Practical4](./Practicals/Practical4) | [README](./Practicals/Practical4/README.md) |
| 5 | MongoDB Integration & Schema Validation with Mongoose | [Practical5](./Practicals/Practical5) | [README](./Practicals/Practical5/README.md) |
| 6 | Full Stack Integration (React + Node.js + MongoDB) | [Practical6](./Practicals/Practical6) | [README](./Practicals/Practical6/README.md) |
| 7 | Authentication & Middleware Pipeline (JWT, `bcryptjs`, Protected Routes) | [Practical7](./Practicals/Practical7) | [README](./Practicals/Practical7/README.md) |
| 8 | Performance Optimization & Lazy Loading in React (`React.lazy`, `Suspense`) | [Practical8](./Practicals/Practical8) | [README](./Practicals/Practical8/README.md) |
| 9 | In-Memory Caching & Query Optimization (`node-cache`, TTL, Invalidation) | [Practical9](./Practicals/Practical9) | [README](./Practicals/Practical9/README.md) |
| 10 | Asynchronous Processing with Event-Driven Architecture (`EventEmitter`) | [Practical10](./Practicals/Practical10) | [README](./Practicals/Practical10/README.md) |
| 11 | Containerization with Docker and Docker Compose | [Practical11](./Practicals/Practical11) | [README](./Practicals/Practical11/README.md) |
| 12 | CI/CD Pipeline with GitHub Actions | [Practical12](./Practicals/Practical12) | [README](./Practicals/Practical12/README.md) |
| 13 | AI API Integration into a Web Application | [Practical13](./Practicals/Practical13) | [README](./Practicals/Practical13/README.md) |

---

## Internal Practical Exam — 1

**Project:** MedCare Plus — Hospital Appointment System (Set A)  
Full-stack React + Express + MongoDB application covering reusable components, routing, REST APIs with custom logging/error middleware, and Mongoose schema validation.

- Folder: [Internal Practical Exam-1](./Internal%20Practical%20Exam-1)
- Setup & details: [Internal Exam README](./Internal%20Practical%20Exam-1/README.md)

---

## External Practical Exam (Set B)

**Project:** MediSlot — Clinic Appointment Booking System (Set B)  
Full-stack React (Vite) + Express + MongoDB platform featuring JWT role-based authentication (`patient`/`doctor`), protected & lazy-loaded routing (`React.lazy` + `Suspense`), slot clash prevention, server-side fee calculation, `node-cache` doctor caching with invalidation, and asynchronous `EventEmitter` background SMS reminders.

- Folder: [External Practical Exam](./External%20Practical%20Exam)
- Setup, API & performance analysis: [External Exam README](./External%20Practical%20Exam/README.md)

---

## Tech Stack

- **Frontend:** React, Vite, React Router DOM
- **Backend:** Node.js, Express
- **Database:** MongoDB, Mongoose
- **Auth & Performance:** JWT, `bcrypt` / `bcryptjs`, `node-cache`, `EventEmitter`
- **DevOps & Testing:** Docker, Docker Compose, GitHub Actions, Jest, Supertest

---

## Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/9081495207/ITUE301-Advanced-Web-Development-Frameworks.git
   cd ITUE301-Advanced-Web-Development-Frameworks
   ```

2. Navigate into a specific practical or exam project (e.g., `Practicals/Practical11`, `Internal Practical Exam-1`, or `External Practical Exam`) and follow its `README.md` for environment variables, dependency installation, and run commands:
   ```bash
   cd Practicals
   npm install
   npm run dev
   ```

---

## Author

**Jainam Kamani** (`24DIT027`)  
ITUE301 — Advanced Web Development Frameworks
