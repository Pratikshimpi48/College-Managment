# College Admission & Management System

A simple, beginner-friendly full-stack **College Admission & Management System** built with **React.js (Vite)**, **Bootstrap 5**, **Node.js**, **Express.js**, and **MySQL**.

---

## Project Structure

```text
College Managment/
├── backend/
│   ├── config/
│   │   ├── db.js
│   │   └── initExtraTables.js
│   ├── controllers/
│   │   ├── admissionController.js
│   │   ├── authController.js
│   │   ├── collegeController.js
│   │   ├── counselingController.js
│   │   ├── courseController.js
│   │   ├── dashboardController.js
│   │   ├── documentController.js
│   │   ├── reportController.js
│   │   └── studentController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── routes/
│   │   ├── admissionRoutes.js
│   │   ├── authRoutes.js
│   │   ├── collegeRoutes.js
│   │   ├── counselingRoutes.js
│   │   ├── courseRoutes.js
│   │   ├── dashboardRoutes.js
│   │   ├── documentRoutes.js
│   │   ├── reportRoutes.js
│   │   └── studentRoutes.js
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
├── database/
│   └── college.sql
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## Prerequisites

- **Node.js** (v18 LTS or later) and **npm**
- **MySQL Server** (v8.0 or later)

---

## 1. Create the MySQL Database

Run the SQL script in `database/college.sql` using MySQL Workbench, MySQL Shell, or the MySQL CLI:

```powershell
mysql -u root -p < database/college.sql
```

This creates the `college_management` database and the following tables:
- `users`
- `courses`
- `students`
- `admissions`
- `college_profile`
- `departments`
- `counseling_sessions`
- `student_documents`

---

## 2. Configure Database Credentials

Open `backend/.env` (or copy `backend/.env.example` to `backend/.env`) and update your MySQL credentials:

```env
PORT=5000

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=college_management

JWT_SECRET=college_management_secret_key_change_in_production
JWT_EXPIRES_IN=1d

ADMIN_NAME=System Admin
ADMIN_EMAIL=admin@college.edu
ADMIN_PASSWORD=Admin@123
```

---

## 3. Install Dependencies & Seed the Default Admin

### Backend

```powershell
cd backend
npm install
npm run seed
```

`npm run seed` hashes the default admin password using `bcrypt` and inserts the admin user into the `users` table.

### Frontend

```powershell
cd frontend
npm install
```

---

## 4. Start the Application

### Start Backend Server (Terminal 1)

```powershell
cd backend
npm run dev
```

Or for standard run without nodemon:

```powershell
npm start
```

The backend API runs on `http://localhost:5000`.

### Start Frontend Dev Server (Terminal 2)

```powershell
cd frontend
npm run dev
```

The frontend runs on `http://localhost:5173`.

### Normal Daily Run (After Initial Setup)

Once dependencies are installed and the database is seeded, start the project anytime with:

```powershell
# Terminal 1
cd backend
npm start

# Terminal 2
cd frontend
npm run dev
```

*(On Windows PowerShell, use `npm.cmd start` and `npm.cmd run dev` if `npm.ps1` is blocked by execution policy.)*

---

## 5. Default Admin Login

Open `http://localhost:5173` in your browser and sign in with the seeded admin account:

- **Email:** `admin@college.edu`
- **Password:** `Admin@123`

---

## API Endpoints

### Authentication
- `POST /api/auth/register` — Create a new admin user account
- `POST /api/auth/login` — Admin login (returns JWT token)

### Dashboard (JWT Protected)
- `GET /api/dashboard/stats` — Total students, total admissions, pending, approved, rejected counts

### Courses (JWT Protected)
- `GET /api/courses` — List all courses
- `POST /api/courses` — Create a course
- `PUT /api/courses/:id` — Update a course
- `DELETE /api/courses/:id` — Delete a course

### Students (JWT Protected)
- `GET /api/students` — List students (supports `?search=` by name or student ID)
- `GET /api/students/:id` — Get student by ID
- `POST /api/students` — Create a student
- `PUT /api/students/:id` — Update a student
- `DELETE /api/students/:id` — Delete a student

### Admissions (JWT Protected)
- `GET /api/admissions` — List admissions (supports `?search=` and `?status=`)
- `GET /api/admissions/:id` — Get full admission application details
- `POST /api/admissions` — Create a new admission application
- `PUT /api/admissions/:id` — Update admission status (`Pending`, `Approved`, `Rejected`) or details
- `DELETE /api/admissions/:id` — Delete an admission application

### College Management (JWT Protected)
- `GET /api/college/profile` — Get college profile details
- `PUT /api/college/profile` — Update college profile details
- `GET /api/college/departments` — List all departments
- `POST /api/college/departments` — Create a department
- `PUT /api/college/departments/:id` — Update a department
- `DELETE /api/college/departments/:id` — Delete a department

### Counseling (JWT Protected)
- `GET /api/counseling` — List counseling sessions (supports `?search=` and `?status=`)
- `POST /api/counseling` — Schedule a counseling session
- `PUT /api/counseling/:id` — Update session details or status (`Scheduled`, `Completed`, `Cancelled`)
- `DELETE /api/counseling/:id` — Delete a counseling session

### Document Management (JWT Protected)
- `GET /api/documents` — List student document records (supports `?search=` and `?status=`)
- `POST /api/documents` — Add a student document record
- `PUT /api/documents/:id` — Update document details or verification status (`Pending`, `Verified`, `Rejected`)
- `DELETE /api/documents/:id` — Delete a document record

### Reports (JWT Protected)
- `GET /api/reports/summary` — Course-wise enrollment breakdown, counseling/document totals, and date/status filtered admission reports
