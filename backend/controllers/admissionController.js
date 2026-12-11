const pool = require('../config/db');

const VALID_STATUSES = ['Pending', 'Approved', 'Rejected'];

const BASE_ADMISSION_SELECT = `
  SELECT
    a.admission_id,
    a.student_id,
    a.application_date,
    a.status,
    s.full_name AS student_name,
    s.email AS student_email,
    s.phone AS student_phone,
    s.gender AS student_gender,
    s.dob AS student_dob,
    s.address AS student_address,
    s.course_id,
    c.course_name,
    c.duration AS course_duration,
    c.fees AS course_fees
  FROM admissions a
  INNER JOIN students s ON a.student_id = s.student_id
  LEFT JOIN courses c ON s.course_id = c.course_id
`;

/**
 * GET /api/admissions
 * Supports optional ?search= and ?status= filters.
 */
async function getAllAdmissions(req, res, next) {
  try {
    const search = req.query.search ? req.query.search.trim() : '';
    const status = req.query.status ? req.query.status.trim() : '';

    const conditions = [];
    const params = [];

    if (search) {
      const likeTerm = `%${search}%`;
      conditions.push(
        '(CAST(a.admission_id AS CHAR) LIKE ? OR CAST(a.student_id AS CHAR) LIKE ? OR s.full_name LIKE ? OR c.course_name LIKE ?)'
      );
      params.push(likeTerm, likeTerm, likeTerm, likeTerm);
    }

    if (status && VALID_STATUSES.includes(status)) {
      conditions.push('a.status = ?');
      params.push(status);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows] = await pool.query(
      `${BASE_ADMISSION_SELECT} ${whereClause} ORDER BY a.admission_id DESC`,
      params
    );

    return res.json(rows);
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/admissions/:id
 */
async function getAdmissionById(req, res, next) {
  try {
    const admissionId = Number(req.params.id);
    if (!Number.isInteger(admissionId) || admissionId <= 0) {
      return res.status(400).json({ message: 'Invalid admission ID.' });
    }

    const [rows] = await pool.query(`${BASE_ADMISSION_SELECT} WHERE a.admission_id = ?`, [
      admissionId,
    ]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Admission application not found.' });
    }

    return res.json(rows[0]);
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/admissions
 */
async function createAdmission(req, res, next) {
  try {
    const studentId = Number(req.body.student_id);
    const applicationDate = req.body.application_date;
    const status = req.body.status || 'Pending';

    if (!Number.isInteger(studentId) || studentId <= 0) {
      return res.status(400).json({ message: 'Please select a valid student.' });
    }
    if (!applicationDate || !/^\d{4}-\d{2}-\d{2}$/.test(applicationDate)) {
      return res.status(400).json({ message: 'A valid application date (YYYY-MM-DD) is required.' });
    }
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Status must be Pending, Approved, or Rejected.' });
    }

    const [studentRows] = await pool.query('SELECT student_id FROM students WHERE student_id = ?', [
      studentId,
    ]);
    if (studentRows.length === 0) {
      return res.status(400).json({ message: 'Selected student does not exist.' });
    }

    const [result] = await pool.query(
      'INSERT INTO admissions (student_id, application_date, status) VALUES (?, ?, ?)',
      [studentId, applicationDate, status]
    );

    const [rows] = await pool.query(`${BASE_ADMISSION_SELECT} WHERE a.admission_id = ?`, [
      result.insertId,
    ]);

    return res.status(201).json({
      message: 'Admission application created successfully.',
      admission: rows[0],
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /api/admissions/:id
 * Updates admission status (Pending/Approved/Rejected) and/or application details.
 */
async function updateAdmission(req, res, next) {
  try {
    const admissionId = Number(req.params.id);
    if (!Number.isInteger(admissionId) || admissionId <= 0) {
      return res.status(400).json({ message: 'Invalid admission ID.' });
    }

    const [existingRows] = await pool.query(
      'SELECT admission_id, student_id, application_date, status FROM admissions WHERE admission_id = ?',
      [admissionId]
    );

    if (existingRows.length === 0) {
      return res.status(404).json({ message: 'Admission application not found.' });
    }

    const existing = existingRows[0];
    const studentId = req.body.student_id !== undefined ? Number(req.body.student_id) : existing.student_id;
    const applicationDate = req.body.application_date !== undefined ? req.body.application_date : existing.application_date;
    const status = req.body.status !== undefined ? req.body.status : existing.status;

    if (!Number.isInteger(studentId) || studentId <= 0) {
      return res.status(400).json({ message: 'Invalid student ID.' });
    }
    if (!applicationDate || !/^\d{4}-\d{2}-\d{2}$/.test(applicationDate)) {
      return res.status(400).json({ message: 'A valid application date (YYYY-MM-DD) is required.' });
    }
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Status must be Pending, Approved, or Rejected.' });
    }

    const [studentRows] = await pool.query('SELECT student_id FROM students WHERE student_id = ?', [
      studentId,
    ]);
    if (studentRows.length === 0) {
      return res.status(400).json({ message: 'Selected student does not exist.' });
    }

    await pool.query(
      'UPDATE admissions SET student_id = ?, application_date = ?, status = ? WHERE admission_id = ?',
      [studentId, applicationDate, status, admissionId]
    );

    const [rows] = await pool.query(`${BASE_ADMISSION_SELECT} WHERE a.admission_id = ?`, [
      admissionId,
    ]);

    return res.json({
      message: `Admission status updated to ${status}.`,
      admission: rows[0],
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/admissions/:id
 */
async function deleteAdmission(req, res, next) {
  try {
    const admissionId = Number(req.params.id);
    if (!Number.isInteger(admissionId) || admissionId <= 0) {
      return res.status(400).json({ message: 'Invalid admission ID.' });
    }

    const [result] = await pool.query('DELETE FROM admissions WHERE admission_id = ?', [admissionId]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Admission application not found.' });
    }

    return res.json({ message: 'Admission application deleted successfully.' });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getAllAdmissions,
  getAdmissionById,
  createAdmission,
  updateAdmission,
  deleteAdmission,
};
