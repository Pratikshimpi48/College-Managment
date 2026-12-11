const pool = require('../config/db');

const VALID_GENDERS = ['Male', 'Female', 'Other'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates student request payload fields.
 */
function validateStudentInput(body) {
  const { full_name, email, phone, dob, gender, address, course_id } = body;

  if (!full_name || !full_name.trim()) {
    return 'Full name is required.';
  }
  if (!email || !EMAIL_REGEX.test(email.trim())) {
    return 'A valid email address is required.';
  }
  if (!phone || !phone.trim()) {
    return 'Phone number is required.';
  }
  if (!dob || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
    return 'A valid date of birth (YYYY-MM-DD) is required.';
  }
  if (!gender || !VALID_GENDERS.includes(gender)) {
    return 'Gender must be Male, Female, or Other.';
  }
  if (!address || !address.trim()) {
    return 'Address is required.';
  }
  const parsedCourseId = Number(course_id);
  if (!course_id || !Number.isInteger(parsedCourseId) || parsedCourseId <= 0) {
    return 'Please select a valid course.';
  }
  return null;
}

const BASE_STUDENT_SELECT = `
  SELECT
    s.student_id,
    s.full_name,
    s.email,
    s.phone,
    s.dob,
    s.gender,
    s.address,
    s.course_id,
    c.course_name
  FROM students s
  LEFT JOIN courses c ON s.course_id = c.course_id
`;

/**
 * GET /api/students
 * Supports optional ?search= query parameter by name or student ID.
 */
async function getAllStudents(req, res, next) {
  try {
    const search = req.query.search ? req.query.search.trim() : '';

    if (search) {
      const likeTerm = `%${search}%`;
      const [rows] = await pool.query(
        `${BASE_STUDENT_SELECT}
         WHERE s.full_name LIKE ? OR CAST(s.student_id AS CHAR) LIKE ?
         ORDER BY s.student_id DESC`,
        [likeTerm, likeTerm]
      );
      return res.json(rows);
    }

    const [rows] = await pool.query(`${BASE_STUDENT_SELECT} ORDER BY s.student_id DESC`);
    return res.json(rows);
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/students/:id
 */
async function getStudentById(req, res, next) {
  try {
    const studentId = Number(req.params.id);
    if (!Number.isInteger(studentId) || studentId <= 0) {
      return res.status(400).json({ message: 'Invalid student ID.' });
    }

    const [rows] = await pool.query(`${BASE_STUDENT_SELECT} WHERE s.student_id = ?`, [studentId]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    return res.json(rows[0]);
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/students
 */
async function createStudent(req, res, next) {
  try {
    const validationError = validateStudentInput(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const fullName = req.body.full_name.trim();
    const email = req.body.email.trim().toLowerCase();
    const phone = req.body.phone.trim();
    const dob = req.body.dob;
    const gender = req.body.gender;
    const address = req.body.address.trim();
    const courseId = Number(req.body.course_id);

    const [courseRows] = await pool.query('SELECT course_id FROM courses WHERE course_id = ?', [
      courseId,
    ]);
    if (courseRows.length === 0) {
      return res.status(400).json({ message: 'Selected course does not exist.' });
    }

    const [result] = await pool.query(
      `INSERT INTO students (full_name, email, phone, dob, gender, address, course_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [fullName, email, phone, dob, gender, address, courseId]
    );

    const [rows] = await pool.query(`${BASE_STUDENT_SELECT} WHERE s.student_id = ?`, [
      result.insertId,
    ]);

    return res.status(201).json({
      message: 'Student added successfully.',
      student: rows[0],
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'A student with this email already exists.' });
    }
    return next(error);
  }
}

/**
 * PUT /api/students/:id
 */
async function updateStudent(req, res, next) {
  try {
    const studentId = Number(req.params.id);
    if (!Number.isInteger(studentId) || studentId <= 0) {
      return res.status(400).json({ message: 'Invalid student ID.' });
    }

    const validationError = validateStudentInput(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const fullName = req.body.full_name.trim();
    const email = req.body.email.trim().toLowerCase();
    const phone = req.body.phone.trim();
    const dob = req.body.dob;
    const gender = req.body.gender;
    const address = req.body.address.trim();
    const courseId = Number(req.body.course_id);

    const [courseRows] = await pool.query('SELECT course_id FROM courses WHERE course_id = ?', [
      courseId,
    ]);
    if (courseRows.length === 0) {
      return res.status(400).json({ message: 'Selected course does not exist.' });
    }

    const [result] = await pool.query(
      `UPDATE students
       SET full_name = ?, email = ?, phone = ?, dob = ?, gender = ?, address = ?, course_id = ?
       WHERE student_id = ?`,
      [fullName, email, phone, dob, gender, address, courseId, studentId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    const [rows] = await pool.query(`${BASE_STUDENT_SELECT} WHERE s.student_id = ?`, [studentId]);

    return res.json({
      message: 'Student updated successfully.',
      student: rows[0],
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'A student with this email already exists.' });
    }
    return next(error);
  }
}

/**
 * DELETE /api/students/:id
 */
async function deleteStudent(req, res, next) {
  try {
    const studentId = Number(req.params.id);
    if (!Number.isInteger(studentId) || studentId <= 0) {
      return res.status(400).json({ message: 'Invalid student ID.' });
    }

    const [result] = await pool.query('DELETE FROM students WHERE student_id = ?', [studentId]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    return res.json({ message: 'Student deleted successfully.' });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
};
