const pool = require('../config/db');

const VALID_ADMISSION_STATUSES = ['Pending', 'Approved', 'Rejected'];

/**
 * GET /api/reports/summary
 * Returns course-wise breakdown, document/counseling totals, and filtered admission report rows.
 */
async function getReportSummary(req, res, next) {
  try {
    const status = req.query.status ? req.query.status.trim() : '';
    const fromDate = req.query.from ? req.query.from.trim() : '';
    const toDate = req.query.to ? req.query.to.trim() : '';

    // 1. Course-wise student and admission summary
    const [courseReport] = await pool.query(`
      SELECT
        c.course_id,
        c.course_name,
        c.duration,
        c.fees,
        COUNT(DISTINCT s.student_id) AS total_students,
        COUNT(a.admission_id) AS total_admissions,
        COALESCE(SUM(CASE WHEN a.status = 'Approved' THEN 1 ELSE 0 END), 0) AS approved_count,
        COALESCE(SUM(CASE WHEN a.status = 'Pending' THEN 1 ELSE 0 END), 0) AS pending_count,
        COALESCE(SUM(CASE WHEN a.status = 'Rejected' THEN 1 ELSE 0 END), 0) AS rejected_count
      FROM courses c
      LEFT JOIN students s ON s.course_id = c.course_id
      LEFT JOIN admissions a ON a.student_id = s.student_id
      GROUP BY c.course_id, c.course_name, c.duration, c.fees
      ORDER BY c.course_name ASC
    `);

    // 2. Counseling summary
    const [[counselingSummary]] = await pool.query(`
      SELECT
        COUNT(*) AS total,
        COALESCE(SUM(CASE WHEN status = 'Scheduled' THEN 1 ELSE 0 END), 0) AS scheduled,
        COALESCE(SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END), 0) AS completed,
        COALESCE(SUM(CASE WHEN status = 'Cancelled' THEN 1 ELSE 0 END), 0) AS cancelled
      FROM counseling_sessions
    `);

    // 3. Document verification summary
    const [[documentSummary]] = await pool.query(`
      SELECT
        COUNT(*) AS total,
        COALESCE(SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END), 0) AS pending,
        COALESCE(SUM(CASE WHEN status = 'Verified' THEN 1 ELSE 0 END), 0) AS verified,
        COALESCE(SUM(CASE WHEN status = 'Rejected' THEN 1 ELSE 0 END), 0) AS rejected
      FROM student_documents
    `);

    // 4. Filtered admissions report rows
    const conditions = [];
    const params = [];

    if (status && VALID_ADMISSION_STATUSES.includes(status)) {
      conditions.push('a.status = ?');
      params.push(status);
    }
    if (fromDate && /^\d{4}-\d{2}-\d{2}$/.test(fromDate)) {
      conditions.push('a.application_date >= ?');
      params.push(fromDate);
    }
    if (toDate && /^\d{4}-\d{2}-\d{2}$/.test(toDate)) {
      conditions.push('a.application_date <= ?');
      params.push(toDate);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const [admissionReport] = await pool.query(
      `SELECT
         a.admission_id,
         a.application_date,
         a.status,
         s.student_id,
         s.full_name AS student_name,
         s.email AS student_email,
         s.phone AS student_phone,
         c.course_name
       FROM admissions a
       INNER JOIN students s ON a.student_id = s.student_id
       LEFT JOIN courses c ON s.course_id = c.course_id
       ${whereClause}
       ORDER BY a.application_date DESC, a.admission_id DESC`,
      params
    );

    return res.json({
      courseReport,
      counselingSummary: {
        total: Number(counselingSummary.total) || 0,
        scheduled: Number(counselingSummary.scheduled) || 0,
        completed: Number(counselingSummary.completed) || 0,
        cancelled: Number(counselingSummary.cancelled) || 0,
      },
      documentSummary: {
        total: Number(documentSummary.total) || 0,
        pending: Number(documentSummary.pending) || 0,
        verified: Number(documentSummary.verified) || 0,
        rejected: Number(documentSummary.rejected) || 0,
      },
      admissionReport,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getReportSummary,
};
