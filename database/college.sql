-- College Admission & Management System Database Schema
-- Database: college_management

CREATE DATABASE IF NOT EXISTS college_management;
USE college_management;

-- 1. Users table (Admin authentication)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'admin',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Courses table
CREATE TABLE IF NOT EXISTS courses (
  course_id INT AUTO_INCREMENT PRIMARY KEY,
  course_name VARCHAR(150) NOT NULL UNIQUE,
  duration VARCHAR(50) NOT NULL,
  fees DECIMAL(10, 2) NOT NULL,
  description TEXT
);

-- 3. Students table
CREATE TABLE IF NOT EXISTS students (
  student_id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(20) NOT NULL,
  dob DATE NOT NULL,
  gender ENUM('Male', 'Female', 'Other') NOT NULL,
  address TEXT NOT NULL,
  course_id INT NULL,
  CONSTRAINT fk_students_course
    FOREIGN KEY (course_id) REFERENCES courses(course_id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE
);

-- 4. Admissions table
CREATE TABLE IF NOT EXISTS admissions (
  admission_id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  application_date DATE NOT NULL,
  status ENUM('Pending', 'Approved', 'Rejected') NOT NULL DEFAULT 'Pending',
  CONSTRAINT fk_admissions_student
    FOREIGN KEY (student_id) REFERENCES students(student_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
);

-- 5. College Profile table (College Management Module)
CREATE TABLE IF NOT EXISTS college_profile (
  id INT PRIMARY KEY DEFAULT 1,
  college_name VARCHAR(150) NOT NULL,
  college_code VARCHAR(50) NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  address TEXT NOT NULL,
  website VARCHAR(150),
  established_year VARCHAR(10)
);

-- 6. Departments table (College Management Module)
CREATE TABLE IF NOT EXISTS departments (
  department_id INT AUTO_INCREMENT PRIMARY KEY,
  department_name VARCHAR(150) NOT NULL UNIQUE,
  department_code VARCHAR(30) NOT NULL UNIQUE,
  hod_name VARCHAR(150) NOT NULL,
  description TEXT
);

-- 7. Counseling Sessions table (Counseling Module)
CREATE TABLE IF NOT EXISTS counseling_sessions (
  counseling_id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  counselor_name VARCHAR(150) NOT NULL,
  session_date DATE NOT NULL,
  status ENUM('Scheduled', 'Completed', 'Cancelled') NOT NULL DEFAULT 'Scheduled',
  notes TEXT,
  CONSTRAINT fk_counseling_student
    FOREIGN KEY (student_id) REFERENCES students(student_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
);

-- 8. Student Documents table (Document Management Module)
CREATE TABLE IF NOT EXISTS student_documents (
  document_id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  document_type VARCHAR(100) NOT NULL,
  document_number VARCHAR(100),
  submitted_date DATE NOT NULL,
  status ENUM('Pending', 'Verified', 'Rejected') NOT NULL DEFAULT 'Pending',
  remarks TEXT,
  CONSTRAINT fk_documents_student
    FOREIGN KEY (student_id) REFERENCES students(student_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
);
