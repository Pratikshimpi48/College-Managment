const pool = require('./db');

/**
 * Ensures tables for College Management, Counseling, and Document Management
 * exist on startup so existing databases upgrade automatically.
 */
async function ensureExtraTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS college_profile (
      id INT PRIMARY KEY DEFAULT 1,
      college_name VARCHAR(150) NOT NULL,
      college_code VARCHAR(50) NOT NULL,
      email VARCHAR(150) NOT NULL,
      phone VARCHAR(30) NOT NULL,
      address TEXT NOT NULL,
      website VARCHAR(150),
      established_year VARCHAR(10)
    )
  `);

  await pool.query(`
    INSERT IGNORE INTO college_profile
      (id, college_name, college_code, email, phone, address, website, established_year)
    VALUES
      (1, 'Springfield College', 'SC-101', 'info@college.edu', '+1-555-0100', '123 College Avenue, Springfield', 'https://springfieldcollege.edu', '1998')
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS departments (
      department_id INT AUTO_INCREMENT PRIMARY KEY,
      department_name VARCHAR(150) NOT NULL UNIQUE,
      department_code VARCHAR(30) NOT NULL UNIQUE,
      hod_name VARCHAR(150) NOT NULL,
      description TEXT
    )
  `);

  await pool.query(`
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
    )
  `);

  await pool.query(`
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
    )
  `);
}

module.exports = ensureExtraTables;
