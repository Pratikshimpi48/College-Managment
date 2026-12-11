const pool = require('../config/db');

/**
 * GET /api/dashboard/stats
 * Returns aggregate counts for students and admissions from MySQL.
 */
async function getStats(req, res, next) {
  try {
    const [[studentRow]] = await pool.query(
      'SELECT COUNT(*) AS totalStudents FROM students'
    );

    const [[admissionRow]] = await pool.query(`
      SELECT
        COUNT(*) AS totalAdmissions,
        COALESCE(SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END), 0) AS pendingAdmissions,
        COALESCE(SUM(CASE WHEN status = 'Approved' THEN 1 ELSE 0 END), 0) AS approvedAdmissions,
        COALESCE(SUM(CASE WHEN status = 'Rejected' THEN 1 ELSE 0 END), 0) AS rejectedAdmissions
      FROM admissions
    `);

    return res.json({
      totalStudents: Number(studentRow.totalStudents) || 0,
      totalAdmissions: Number(admissionRow.totalAdmissions) || 0,
      pendingAdmissions: Number(admissionRow.pendingAdmissions) || 0,
      approvedAdmissions: Number(admissionRow.approvedAdmissions) || 0,
      rejectedAdmissions: Number(admissionRow.rejectedAdmissions) || 0,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getStats,
};
