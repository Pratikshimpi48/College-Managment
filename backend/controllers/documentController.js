const pool = require('../config/db');

const VALID_STATUSES = ['Pending', 'Verified', 'Rejected'];

const BASE_DOCUMENT_SELECT = `
  SELECT
    d.document_id,
    d.student_id,
    d.document_type,
    d.document_number,
    d.submitted_date,
    d.status,
    d.remarks,
    s.full_name AS student_name,
    c.course_name
  FROM student_documents d
  INNER JOIN students s ON d.student_id = s.student_id
  LEFT JOIN courses c ON s.course_id = c.course_id
`;

/**
 * GET /api/documents
 */
async function getAllDocuments(req, res, next) {
  try {
    const search = req.query.search ? req.query.search.trim() : '';
    const status = req.query.status ? req.query.status.trim() : '';

    const conditions = [];
    const params = [];

    if (search) {
      const likeTerm = `%${search}%`;
      conditions.push(
        '(CAST(d.document_id AS CHAR) LIKE ? OR CAST(d.student_id AS CHAR) LIKE ? OR s.full_name LIKE ? OR d.document_type LIKE ? OR d.document_number LIKE ?)'
      );
      params.push(likeTerm, likeTerm, likeTerm, likeTerm, likeTerm);
    }

    if (status && VALID_STATUSES.includes(status)) {
      conditions.push('d.status = ?');
      params.push(status);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows] = await pool.query(
      `${BASE_DOCUMENT_SELECT} ${whereClause} ORDER BY d.document_id DESC`,
      params
    );

    return res.json(rows);
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/documents
 */
async function createDocument(req, res, next) {
  try {
    const studentId = Number(req.body.student_id);
    const documentType = req.body.document_type ? req.body.document_type.trim() : '';
    const documentNumber = req.body.document_number ? req.body.document_number.trim() : '';
    const submittedDate = req.body.submitted_date;
    const status = req.body.status || 'Pending';
    const remarks = req.body.remarks ? req.body.remarks.trim() : '';

    if (!Number.isInteger(studentId) || studentId <= 0) {
      return res.status(400).json({ message: 'Please select a valid student.' });
    }
    if (!documentType) {
      return res.status(400).json({ message: 'Document type is required.' });
    }
    if (!submittedDate || !/^\d{4}-\d{2}-\d{2}$/.test(submittedDate)) {
      return res.status(400).json({ message: 'A valid submission date (YYYY-MM-DD) is required.' });
    }
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid document status.' });
    }

    const [studentRows] = await pool.query('SELECT student_id FROM students WHERE student_id = ?', [
      studentId,
    ]);
    if (studentRows.length === 0) {
      return res.status(400).json({ message: 'Selected student does not exist.' });
    }

    const [result] = await pool.query(
      `INSERT INTO student_documents (student_id, document_type, document_number, submitted_date, status, remarks)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [studentId, documentType, documentNumber, submittedDate, status, remarks]
    );

    const [rows] = await pool.query(`${BASE_DOCUMENT_SELECT} WHERE d.document_id = ?`, [
      result.insertId,
    ]);

    return res.status(201).json({
      message: 'Document record added successfully.',
      document: rows[0],
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /api/documents/:id
 */
async function updateDocument(req, res, next) {
  try {
    const documentId = Number(req.params.id);
    if (!Number.isInteger(documentId) || documentId <= 0) {
      return res.status(400).json({ message: 'Invalid document ID.' });
    }

    const [existingRows] = await pool.query(
      'SELECT document_id, student_id, document_type, document_number, submitted_date, status, remarks FROM student_documents WHERE document_id = ?',
      [documentId]
    );
    if (existingRows.length === 0) {
      return res.status(404).json({ message: 'Document record not found.' });
    }

    const existing = existingRows[0];
    const studentId =
      req.body.student_id !== undefined ? Number(req.body.student_id) : existing.student_id;
    const documentType =
      req.body.document_type !== undefined
        ? req.body.document_type.trim()
        : existing.document_type;
    const documentNumber =
      req.body.document_number !== undefined
        ? req.body.document_number.trim()
        : existing.document_number;
    const submittedDate =
      req.body.submitted_date !== undefined ? req.body.submitted_date : existing.submitted_date;
    const status = req.body.status !== undefined ? req.body.status : existing.status;
    const remarks = req.body.remarks !== undefined ? req.body.remarks.trim() : existing.remarks;

    if (!Number.isInteger(studentId) || studentId <= 0) {
      return res.status(400).json({ message: 'Invalid student ID.' });
    }
    if (!documentType) {
      return res.status(400).json({ message: 'Document type is required.' });
    }
    if (!submittedDate || !/^\d{4}-\d{2}-\d{2}$/.test(submittedDate)) {
      return res.status(400).json({ message: 'A valid submission date (YYYY-MM-DD) is required.' });
    }
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid document status.' });
    }

    await pool.query(
      `UPDATE student_documents
       SET student_id = ?, document_type = ?, document_number = ?, submitted_date = ?, status = ?, remarks = ?
       WHERE document_id = ?`,
      [studentId, documentType, documentNumber, submittedDate, status, remarks, documentId]
    );

    const [rows] = await pool.query(`${BASE_DOCUMENT_SELECT} WHERE d.document_id = ?`, [
      documentId,
    ]);

    return res.json({
      message: `Document status updated to ${status}.`,
      document: rows[0],
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/documents/:id
 */
async function deleteDocument(req, res, next) {
  try {
    const documentId = Number(req.params.id);
    if (!Number.isInteger(documentId) || documentId <= 0) {
      return res.status(400).json({ message: 'Invalid document ID.' });
    }

    const [result] = await pool.query('DELETE FROM student_documents WHERE document_id = ?', [
      documentId,
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Document record not found.' });
    }

    return res.json({ message: 'Document record deleted successfully.' });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getAllDocuments,
  createDocument,
  updateDocument,
  deleteDocument,
};
