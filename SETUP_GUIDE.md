# Complete Beginner Setup Guide — College Admission & Management System

If you just received this project folder and have never set up a Node.js + React + MySQL project before, follow these steps **in exact order**. Everything is explained from scratch.

---

## Step 1: Install Required Software (One-Time Setup)

Before running the project, make sure these two programs are installed on your computer:

### 1. Install Node.js (includes `npm`)
1. Go to [https://nodejs.org/](https://nodejs.org/)
2. Download the **LTS** (Long Term Support) version for your OS (Windows / macOS).
3. Run the installer and click **Next** through all steps (keep default settings checked).
4. To verify it worked, open a new **Terminal / Command Prompt / PowerShell** and run:
   ```powershell
   node -v
   npm -v
   ```
   You should see version numbers printed (for example `v20.x.x` or `v22.x.x`).

### 2. Install MySQL Server (and MySQL Workbench)
1. Download **MySQL Installer** (Windows) from [https://dev.mysql.com/downloads/installer/](https://dev.mysql.com/downloads/installer/) (or MySQL Community Server for macOS).
2. During installation:
   - Choose **Developer Default** (or install both **MySQL Server** and **MySQL Workbench**).
   - When asked to set a **MySQL Root Password**, type a simple password you will remember (for example `root123` or `mysql123`) and write it down — you will need it in Step 3.
   - Make sure the MySQL Windows service (`MySQL80`) is started.

*(Note: If you already have **XAMPP** installed, you can start **MySQL** from the XAMPP Control Panel instead—in XAMPP, the default `root` password is usually empty.)*

---

## Step 2: Create the Database (`college_management`)

You only need to do this once. Choose **either Option A (easier) or Option B**:

### Option A: Using MySQL Workbench (Recommended for Beginners)
1. Open **MySQL Workbench** and click on your local MySQL connection (enter your root password if asked).
2. In the top menu, click **File → Open SQL Script...**
3. Browse to this project folder and select:
   `database/college.sql`
4. Click the **Lightning Bolt (⚡)** icon at the top of the query editor to run the entire script.
5. Refresh the **Schemas** panel on the left — you should now see `college_management` with 4 tables: `users`, `courses`, `students`, and `admissions`.

### Option B: Using Command Line / PowerShell
Open a terminal inside the project root folder and run:

```powershell
mysql -u root -p < database/college.sql
```

When prompted for `Enter password:`, type your MySQL root password and press **Enter**.

---

## Step 3: Enter Your MySQL Password in `backend/.env`

1. Open the project folder and go into the `backend` folder.
2. Open the file named `.env` in Notepad or VS Code. *(If `.env` does not exist, copy `.env.example` and rename the copy to `.env`.)*
3. Find the line `DB_PASSWORD=` and type your MySQL root password right after `=` (with **no spaces** around `=`):

```env
PORT=5000

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=college_management

JWT_SECRET=college_management_secret_key_change_in_production
JWT_EXPIRES_IN=1d

ADMIN_NAME=System Admin
ADMIN_EMAIL=admin@college.edu
ADMIN_PASSWORD=Admin@123
```

*(If your MySQL `root` user has NO password, leave `DB_PASSWORD=` blank.)*

4. Save and close the file.

---

## Step 4: Set Up and Start the Backend Server

1. Open a **Terminal / PowerShell** window inside the `backend` folder (or navigate to it):
   ```powershell
   cd backend
   ```
2. Install all backend packages (needs internet connection, done once):
   ```powershell
   npm install
   ```
3. Create the default admin account in MySQL (done once):
   ```powershell
   npm run seed
   ```
   You should see: `Default admin account created successfully.`
4. Start the backend server:
   ```powershell
   npm start
   ```
   You should see: `Server is running on http://localhost:5000`

> **Important:** Leave this terminal window open and running! Closing it stops the backend server.

---

## Step 5: Set Up and Start the Frontend Website

1. Open a **SECOND (new) Terminal / PowerShell** window inside the `frontend` folder:
   ```powershell
   cd frontend
   ```
2. Install all frontend packages (needs internet connection, done once):
   ```powershell
   npm install
   ```
3. Start the frontend app:
   ```powershell
   npm run dev
   ```
   You should see a local URL like: `Local: http://localhost:5173/`

> **Important:** Leave this second terminal window open as well!

---

## Step 6: Open the App and Log In

1. Open Chrome, Edge, or any web browser.
2. Go to: **http://localhost:5173**
3. Log in using the default admin account:
   - **Email:** `admin@college.edu`
   - **Password:** `Admin@123`

### Suggested First Steps Inside the App
1. Go to **Courses** and add 1–2 courses (e.g., *B.Sc. Computer Science*, *3 Years*, *45000*).
2. Go to **Students** and add a student assigned to a course.
3. Go to **Admissions** and create an admission application for that student, view its details, and test **Approve** / **Reject**.
4. Go back to **Dashboard** to see all counts update live from MySQL.

---

## Normal Project Running Commands (Every Time After Setup)

Once you have completed Steps 1–5 once, you do **not** need to run `npm install`, `college.sql`, or `npm run seed` again. Next time you turn on your PC, just run these two commands in two separate terminals:

**Terminal 1 — Start Backend:**
```powershell
cd backend
npm start
```

**Terminal 2 — Start Frontend:**
```powershell
cd frontend
npm run dev
```

Then open **http://localhost:5173** in your browser.

*(Note for Windows PowerShell users: if `npm` gives a script execution policy error, run `npm.cmd start` and `npm.cmd run dev` instead.)*

---

## Troubleshooting Common Problems

| Problem | Cause & Fix |
| :--- | :--- |
| `'node' is not recognized` or `'npm' is not recognized` | Node.js is not installed yet, or you need to **close and reopen** your terminal after installing Node.js. |
| `npm.ps1 cannot be loaded because running scripts is disabled` | Windows PowerShell blocks `.ps1` scripts by default. Either run `npm.cmd` instead of `npm` (e.g., `npm.cmd install`, `npm.cmd run dev`), or run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once in PowerShell. |
| `Access denied for user 'root'@'localhost'` | The password in `backend/.env` (`DB_PASSWORD=`) does not match your MySQL root password. Update `backend/.env` and re-run `npm run seed`. |
| `connect ECONNREFUSED 127.0.0.1:3306` | MySQL Server is not running. Open **Services** (Windows) and start `MySQL80`, or start MySQL in **XAMPP**. |
| `Unknown database 'college_management'` | You skipped Step 2. Run `database/college.sql` in MySQL Workbench or CLI first. |
| `Invalid email or password` on login | You skipped `npm run seed` in Step 4. Run `npm run seed` inside `backend/`. |
| Login button fails / Network Error in browser | Make sure the **backend** terminal (`http://localhost:5000`) is still open and running. |
| Port `5000` or `5173` already in use | Another program is using that port. Close the old terminal or change `PORT=5001` in `backend/.env` (and update `frontend/vite.config.js` proxy target to `http://localhost:5001`). |
