const pool = require('../config/db');

const VALID_STATUSES = ['Scheduled', 'Completed', 'Cancelled'];

const BASE_COUNSELING_SELECT = `
  SELECT
    cs.counseling_id,
    cs.student_id,
    cs.counselor_name,
    cs.session_date,
    cs.status,
    cs.notes,
    s.full_name AS student_name,
    s.email AS student_email,
    c.course_name
  FROM counseling_sessions cs
  INNER JOIN students s ON cs.student_id = s.student_id
  LEFT JOIN courses c ON s.course_id = c.course_id
`;

/**
 * GET /api/counseling
 */
async function getAllSessions(req, res, next) {
  try {
    const search = req.query.search ? req.query.search.trim() : '';
    const status = req.query.status ? req.query.status.trim() : '';

    const conditions = [];
    const params = [];

    if (search) {
      const likeTerm = `%${search}%`;
      conditions.push(
        '(CAST(cs.counseling_id AS CHAR) LIKE ? OR CAST(cs.student_id AS CHAR) LIKE ? OR s.full_name LIKE ? OR cs.counselor_name LIKE ?)'
      );
      params.push(likeTerm, likeTerm, likeTerm, likeTerm);
    }

    if (status && VALID_STATUSES.includes(status)) {
      conditions.push('cs.status = ?');
      params.push(status);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows] = await pool.query(
      `${BASE_COUNSELING_SELECT} ${whereClause} ORDER BY cs.session_date DESC, cs.counseling_id DESC`,
      params
    );

    return res.json(rows);
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/counseling
 */
async function createSession(req, res, next) {
  try {
    const studentId = Number(req.body.student_id);
    const counselorName = req.body.counselor_name ? req.body.counselor_name.trim() : '';
    const sessionDate = req.body.session_date;
    const status = req.body.status || 'Scheduled';
    const notes = req.body.notes ? req.body.notes.trim() : '';

    if (!Number.isInteger(studentId) || studentId <= 0) {
      return res.status(400).json({ message: 'Please select a valid student.' });
    }
    if (!counselorName) {
      return res.status(400).json({ message: 'Counselor name is required.' });
    }
    if (!sessionDate || !/^\d{4}-\d{2}-\d{2}$/.test(sessionDate)) {
      return res.status(400).json({ message: 'A valid session date (YYYY-MM-DD) is required.' });
    }
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid counseling status.' });
    }

    const [studentRows] = await pool.query('SELECT student_id FROM students WHERE student_id = ?', [
      studentId,
    ]);
    if (studentRows.length === 0) {
      return res.status(400).json({ message: 'Selected student does not exist.' });
    }

    const [result] = await pool.query(
      'INSERT INTO counseling_sessions (student_id, counselor_name, session_date, status, notes) VALUES (?, ?, ?, ?, ?)',
      [studentId, counselorName, sessionDate, status, notes]
    );

    const [rows] = await pool.query(`${BASE_COUNSELING_SELECT} WHERE cs.counseling_id = ?`, [
      result.insertId,
    ]);

    return res.status(201).json({
      message: 'Counseling session created successfully.',
      session: rows[0],
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /api/counseling/:id
 */
async function updateSession(req, res, next) {
  try {
    const counselingId = Number(req.params.id);
    if (!Number.isInteger(counselingId) || counselingId <= 0) {
      return res.status(400).json({ message: 'Invalid counseling ID.' });
    }

    const [existingRows] = await pool.query(
      'SELECT counseling_id, student_id, counselor_name, session_date, status, notes FROM counseling_sessions WHERE counseling_id = ?',
      [counselingId]
    );
    if (existingRows.length === 0) {
      return res.status(404).json({ message: 'Counseling session not found.' });
    }

    const existing = existingRows[0];
    const studentId =
      req.body.student_id !== undefined ? Number(req.body.student_id) : existing.student_id;
    const counselorName =
      req.body.counselor_name !== undefined
        ? req.body.counselor_name.trim()
        : existing.counselor_name;
    const sessionDate =
      req.body.session_date !== undefined ? req.body.session_date : existing.session_date;
    const status = req.body.status !== undefined ? req.body.status : existing.status;
    const notes = req.body.notes !== undefined ? req.body.notes.trim() : existing.notes;

    if (!Number.isInteger(studentId) || studentId <= 0) {
      return res.status(400).json({ message: 'Invalid student ID.' });
    }
    if (!counselorName) {
      return res.status(400).json({ message: 'Counselor name is required.' });
    }
    if (!sessionDate || !/^\d{4}-\d{2}-\d{2}$/.test(sessionDate)) {
      return res.status(400).json({ message: 'A valid session date (YYYY-MM-DD) is required.' });
    }
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid counseling status.' });
    }

    await pool.query(
      `UPDATE counseling_sessions
       SET student_id = ?, counselor_name = ?, session_date = ?, status = ?, notes = ?
       WHERE counseling_id = ?`,
      [studentId, counselorName, sessionDate, status, notes, counselingId]
    );

    const [rows] = await pool.query(`${BASE_COUNSELING_SELECT} WHERE cs.counseling_id = ?`, [
      counselingId,
    ]);

    return res.json({
      message: 'Counseling session updated successfully.',
      session: rows[0],
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/counseling/:id
 */
async function deleteSession(req, res, next) {
  try {
    const counselingId = Number(req.params.id);
    if (!Number.isInteger(counselingId) || counselingId <= 0) {
      return res.status(400).json({ message: 'Invalid counseling ID.' });
    }

    const [result] = await pool.query('DELETE FROM counseling_sessions WHERE counseling_id = ?', [
      counselingId,
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Counseling session not found.' });
    }

    return res.json({ message: 'Counseling session deleted successfully.' });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getAllSessions,
  createSession,
  updateSession,
  deleteSession,
};
