# Project Understanding Guide — College Admission & Management System

This document explains how the project works in simple terms so you can easily understand, present, and demonstrate it for your college project.

---

## 1. What This Project Does

The **College Admission & Management System** is a full-stack web application for college administrators to manage:

1. **Admin Authentication:** Secure login and logout using JWT (JSON Web Tokens) and `bcrypt` password hashing.
2. **Dashboard Overview:** Live counts of Total Students, Total Admissions, Pending Admissions, Approved Admissions, and Rejected Admissions.
3. **Course Management:** Add, view, edit, and delete courses (name, duration, fees, description).
4. **Student Management:** Add, view, edit, delete, and search students (with auto-generated Student ID and assigned course).
5. **Admission Management:** Create admission applications, view detailed application info, approve or reject applications, delete applications, and search/filter by status.
6. **College Management:** Manage the college profile (name, code, contact details, address) and academic departments (CRUD).
7. **Counseling Module:** Schedule, search, update, complete, and delete student counseling sessions.
8. **Document Management:** Track student document submissions (marksheets, ID proofs, certificates) and verify or reject them.
9. **Reports Module:** View course-wise enrollment and admission statistics, filter admission reports by status and date range, print reports, and export CSV files.

---

## 2. How the Tech Stack Connects

```text
[ React + Bootstrap 5 Frontend ]  (http://localhost:5173)
               │
               │  HTTP REST APIs (Axios + JWT Token in Header)
               ▼
[ Node.js + Express.js Backend ]  (http://localhost:5000)
               │
               │  Parameterized SQL Queries (mysql2)
               ▼
[ MySQL Database: college_management ]  (localhost:3306)
```

1. **Frontend (`frontend/`):** Built with React.js (Vite) and styled with Bootstrap 5. It shows pages, forms, tables, and modals, and sends requests to the backend using Axios.
2. **Backend (`backend/`):** Built with Node.js and Express.js. It receives API requests, checks the JWT token for security, validates input data, runs SQL queries, and returns JSON responses.
3. **Database (`database/college.sql`):** MySQL stores all permanent data across 8 tables (`users`, `courses`, `students`, `admissions`, `college_profile`, `departments`, `counseling_sessions`, `student_documents`).

---

## 3. Folder-by-Folder Breakdown

### `database/`
- `college.sql`: SQL script that creates the `college_management` database and all 4 tables with primary keys and foreign keys.

### `backend/`
- `server.js`: Entry point of the backend. Sets up Express, CORS, JSON parsing, mounts all API routes, and handles errors.
- `seed.js`: Standalone script (`npm run seed`) that hashes the default admin password with `bcrypt` and inserts the default admin account into the `users` table.
- `config/db.js`: Creates a MySQL connection pool using values from `backend/.env`.
- `middleware/authMiddleware.js`: Checks the `Authorization: Bearer <token>` header on protected routes. Rejects requests with `401` if the token is missing or invalid.
- `controllers/`: Contains the business logic and SQL queries for each module:
  - `authController.js`: Verifies email + password (`bcrypt.compare`) and creates a signed JWT token.
  - `dashboardController.js`: Runs `COUNT(*)` and conditional `SUM(...)` SQL queries for dashboard statistics.
  - `courseController.js`: CRUD SQL operations for `courses`.
  - `studentController.js`: CRUD + search SQL operations for `students` (joined with `courses` to show course names).
  - `admissionController.js`: CRUD + status update + search/filter SQL operations for `admissions` (joined with `students` and `courses`).
  - `collegeController.js`: College profile and departments CRUD SQL operations.
  - `counselingController.js`: Counseling session CRUD + search/status filter SQL operations.
  - `documentController.js`: Student document tracking and verification CRUD SQL operations.
  - `reportController.js`: SQL aggregation queries for course-wise enrollment, counseling/document summaries, and filtered admission reports.
- `routes/`: Maps URL paths (like `/api/students`) to controller functions and attaches `authMiddleware`.

### `frontend/src/`
- `main.jsx`: Loads Bootstrap 5 CSS/JS, Bootstrap Icons, and renders `App.jsx`.
- `App.jsx`: Sets up React Router routes (`/login`, `/`, `/students`, `/admissions`, `/courses`).
- `services/api.js`: Shared Axios instance. Automatically attaches the saved JWT token from `localStorage` to every API request and redirects to `/login` if a `401` unauthorized response occurs.
- `context/AuthContext.jsx`: Stores `token` and `user` state and provides `login()` and `logout()` functions across the app.
- `components/`:
  - `ProtectedRoute.jsx`: Blocks unauthenticated users from opening admin pages and redirects them to `/login`.
  - `Layout.jsx`: Responsive left sidebar navigation (Dashboard, Students, Admissions, Courses, Logout) and top bar.
  - `ConfirmModal.jsx`: Confirmation popup before deleting any record.
  - `AlertMessage.jsx`: Displays success and error banners.
- `pages/`:
  - `LoginPage.jsx`: Admin login screen.
  - `DashboardPage.jsx`: 5 statistic cards fetched from `/api/dashboard/stats`.
  - `CoursesPage.jsx`: Course table + Add/Edit modal + Delete confirmation.
  - `StudentsPage.jsx`: Student search + table + Add/Edit modal + Delete confirmation.
  - `AdmissionsPage.jsx`: Admission search/status filter + table + New Admission modal + View Details modal + Approve/Reject buttons + Delete confirmation.
  - `CollegePage.jsx`: College profile settings form + Departments table and CRUD modals.
  - `CounselingPage.jsx`: Counseling sessions search/filter + schedule/edit modals + quick Complete button.
  - `DocumentsPage.jsx`: Student document records search/filter + add/edit modals + Verify/Reject buttons.
  - `ReportsPage.jsx`: Summary metrics, course-wise breakdown, date/status filters, Print, and CSV export.

---

## 4. Database Tables & Relationships

1. **`users`**: Stores admin login accounts (`id`, `name`, `email`, `password`, `role`, `created_at`).
2. **`courses`**: Stores college courses (`course_id`, `course_name`, `duration`, `fees`, `description`).
3. **`students`**: Stores student profiles (`student_id`, `full_name`, `email`, `phone`, `dob`, `gender`, `address`, `course_id`).
   - **Relationship:** `students.course_id` references `courses.course_id` (`ON DELETE RESTRICT` prevents deleting a course while students are still enrolled in it).
4. **`admissions`**: Stores admission applications (`admission_id`, `student_id`, `application_date`, `status`).
   - **Relationship:** `admissions.student_id` references `students.student_id` (`ON DELETE CASCADE` automatically removes an application if that student record is deleted).
5. **`college_profile` & `departments`**: Store institution profile details and academic departments.
6. **`counseling_sessions`**: Tracks counseling appointments linked to `students(student_id)` (`ON DELETE CASCADE`).
7. **`student_documents`**: Tracks submitted admission documents and verification status linked to `students(student_id)` (`ON DELETE CASCADE`).

---

## 5. How Authentication & Security Work

1. When you run `npm run seed`, the default admin password (`Admin@123`) is hashed using `bcrypt` before saving into MySQL. Plaintext passwords are never stored.
2. When an admin submits the login form, `POST /api/auth/login` compares the entered password against the stored bcrypt hash.
3. If valid, the backend generates a JWT token signed with `JWT_SECRET` and returns it to the frontend.
4. The frontend saves the token in `localStorage` and sends it in the `Authorization: Bearer <token>` header on every protected API call.
5. Clicking **Logout** removes the token from `localStorage` and redirects to `/login`.
6. All SQL queries use `?` placeholders (parameterized queries) to prevent SQL injection attacks.

---

## 6. Typical Demo Workflow (For Presentation)

1. Start at `/login` and sign in as `admin@college.edu` / `Admin@123`.
2. Show the **Dashboard** (all counts come live from MySQL).
3. Go to **Courses** and add a course (e.g., *B.Sc. Computer Science*, *3 Years*, *45000*).
4. Go to **Students** and add a student assigned to that course, then demonstrate **Search** and **Edit**.
5. Go to **Admissions**, create an application for that student, click **View** to show full details, and click **Approve** or **Reject**.
6. Return to the **Dashboard** to show that Total Students, Total Admissions, and Approved/Pending/Rejected counts updated automatically.

---

## 7. How to Run This Project Locally

### Prerequisites
- **Node.js** (v18 LTS or newer) and **npm**
- **MySQL Server** (v8.0 or newer) running locally

### Step 1: Create the MySQL Database
Run the SQL schema script in `database/college.sql`:

```powershell
mysql -u root -p < database/college.sql
```

*(Enter your MySQL `root` password when prompted. You can also open and run `database/college.sql` inside MySQL Workbench.)*

### Step 2: Configure Database Credentials
Open `backend/.env` and set your MySQL password and configuration:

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

### Step 3: Install Backend Dependencies & Seed Admin User
Open a terminal in `backend/`:

```powershell
cd backend
npm install
npm run seed
```

### Step 4: Start the Backend Server
In the same `backend/` terminal:

```powershell
npm start
```
*(Or `npm run dev` to auto-restart on file changes with nodemon.)*

The backend API will run at `http://localhost:5000`.

### Step 5: Install Frontend Dependencies & Start the Frontend
Open a second terminal in `frontend/`:

```powershell
cd frontend
npm install
npm run dev
```

The React app will run at `http://localhost:5173`.

### Step 6: Log In
Open `http://localhost:5173` in your browser and log in with:
- **Email:** `admin@college.edu`
- **Password:** `Admin@123`

### Normal Project Running Commands (After Setup Is Done)
Once the initial setup above is completed, whenever you want to run the project again later (no need to re-run `npm install`, SQL import, or `npm run seed`):

**Terminal 1 (Backend):**
```powershell
cd backend
npm start
```

**Terminal 2 (Frontend):**
```powershell
cd frontend
npm run dev
```

Then open **http://localhost:5173** in your browser. *(On Windows PowerShell, if `npm` is blocked by execution policy, use `npm.cmd start` and `npm.cmd run dev` instead.)*

---

## 8. Scope of the Project

What is **included** in the current system:

- **Single Admin Portal:** Centralized interface for college administrative staff.
- **Secure Authentication:** Email/password validation against MySQL, `bcrypt` password hashing, JWT-protected API endpoints, and protected frontend routes.
- **Live Dashboard Metrics:** Real-time SQL counts for total students, total admissions, and admission status breakdowns (`Pending`, `Approved`, `Rejected`).
- **Course Management:** Full CRUD (Create, Read, Update, Delete) with duplicate course-name prevention and safe foreign-key protection so courses with enrolled students cannot be accidentally deleted.
- **Student Management:** Full CRUD, auto-generated Student IDs, course assignment, and search by student name or ID.
- **Admission Workflow:** Create applications linked to students, inspect individual student/course/application details in a modal, approve or reject applications, delete applications, and search/filter by status.
- **College Management:** Configure college profile details and manage academic departments.
- **Counseling & Document Tracking:** Schedule student counseling sessions and verify/reject submitted admission documents.
- **Reports & Export:** Course-wise enrollment/admission summaries, date and status filtered reports, browser printing, and CSV export.
- **Responsive UI:** Works on both desktop and mobile screens using Bootstrap 5.

---

## 9. Limitations & Future Enhancements

Because this is a clean, beginner-friendly college project, the following items are **outside the current scope** (and make great points for a "Future Scope" slide in your presentation):

1. **Admin-Only Login (No Student/Faculty Portals):** Only administrators can log in. Students cannot self-register or track their own application status online yet.
2. **Metadata-Only Document Tracking (No File Binary Uploads):** Document Management tracks document types, reference numbers, dates, and verification status in MySQL, without uploading/storing physical PDF/image files on disk or cloud storage.
3. **No Automated Notifications:** Approving or rejecting an admission updates the database status, but does not send email or SMS alerts to the student.
4. **No Fee Payment or Receipt Generation:** Course fees are stored for reference only; online payment gateways and fee receipts are not included.
5. **No Attendance, Timetable, or Exam Modules:** Focused on College Setup, Courses, Students, Admissions, Counseling, Documents, and Reports rather than full academic ERP features.
6. **No Server-Side Pagination:** Tables load matching records at once (works smoothly for college demos; pagination would be added for very large datasets).
7. **Token Storage in `localStorage`:** JWT tokens are stored in browser `localStorage` for simplicity; a production deployment would typically pair this with `httpOnly` cookies and refresh tokens.

