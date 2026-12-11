const pool = require('../config/db');

/**
 * GET /api/college/profile
 */
async function getCollegeProfile(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT id, college_name, college_code, email, phone, address, website, established_year FROM college_profile WHERE id = 1'
    );
    return res.json(rows[0] || null);
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /api/college/profile
 */
async function updateCollegeProfile(req, res, next) {
  try {
    const { college_name, college_code, email, phone, address, website, established_year } = req.body;

    if (!college_name || !college_name.trim()) {
      return res.status(400).json({ message: 'College name is required.' });
    }
    if (!college_code || !college_code.trim()) {
      return res.status(400).json({ message: 'College code is required.' });
    }
    if (!email || !email.trim()) {
      return res.status(400).json({ message: 'College email is required.' });
    }
    if (!phone || !phone.trim()) {
      return res.status(400).json({ message: 'College phone is required.' });
    }
    if (!address || !address.trim()) {
      return res.status(400).json({ message: 'College address is required.' });
    }

    await pool.query(
      `INSERT INTO college_profile (id, college_name, college_code, email, phone, address, website, established_year)
       VALUES (1, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         college_name = VALUES(college_name),
         college_code = VALUES(college_code),
         email = VALUES(email),
         phone = VALUES(phone),
         address = VALUES(address),
         website = VALUES(website),
         established_year = VALUES(established_year)`,
      [
        college_name.trim(),
        college_code.trim(),
        email.trim(),
        phone.trim(),
        address.trim(),
        website ? website.trim() : '',
        established_year ? String(established_year).trim() : '',
      ]
    );

    const [rows] = await pool.query(
      'SELECT id, college_name, college_code, email, phone, address, website, established_year FROM college_profile WHERE id = 1'
    );

    return res.json({
      message: 'College profile updated successfully.',
      profile: rows[0],
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * Validates department fields.
 */
function validateDepartmentInput(body) {
  const { department_name, department_code, hod_name } = body;
  if (!department_name || !department_name.trim()) {
    return 'Department name is required.';
  }
  if (!department_code || !department_code.trim()) {
    return 'Department code is required.';
  }
  if (!hod_name || !hod_name.trim()) {
    return 'Head of Department (HOD) name is required.';
  }
  return null;
}

/**
 * GET /api/college/departments
 */
async function getAllDepartments(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT department_id, department_name, department_code, hod_name, description FROM departments ORDER BY department_id DESC'
    );
    return res.json(rows);
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/college/departments
 */
async function createDepartment(req, res, next) {
  try {
    const validationError = validateDepartmentInput(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const departmentName = req.body.department_name.trim();
    const departmentCode = req.body.department_code.trim().toUpperCase();
    const hodName = req.body.hod_name.trim();
    const description = req.body.description ? req.body.description.trim() : '';

    const [result] = await pool.query(
      'INSERT INTO departments (department_name, department_code, hod_name, description) VALUES (?, ?, ?, ?)',
      [departmentName, departmentCode, hodName, description]
    );

    const [rows] = await pool.query(
      'SELECT department_id, department_name, department_code, hod_name, description FROM departments WHERE department_id = ?',
      [result.insertId]
    );

    return res.status(201).json({
      message: 'Department added successfully.',
      department: rows[0],
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Department name or code already exists.' });
    }
    return next(error);
  }
}

/**
 * PUT /api/college/departments/:id
 */
async function updateDepartment(req, res, next) {
  try {
    const departmentId = Number(req.params.id);
    if (!Number.isInteger(departmentId) || departmentId <= 0) {
      return res.status(400).json({ message: 'Invalid department ID.' });
    }

    const validationError = validateDepartmentInput(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const departmentName = req.body.department_name.trim();
    const departmentCode = req.body.department_code.trim().toUpperCase();
    const hodName = req.body.hod_name.trim();
    const description = req.body.description ? req.body.description.trim() : '';

    const [result] = await pool.query(
      'UPDATE departments SET department_name = ?, department_code = ?, hod_name = ?, description = ? WHERE department_id = ?',
      [departmentName, departmentCode, hodName, description, departmentId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Department not found.' });
    }

    const [rows] = await pool.query(
      'SELECT department_id, department_name, department_code, hod_name, description FROM departments WHERE department_id = ?',
      [departmentId]
    );

    return res.json({
      message: 'Department updated successfully.',
      department: rows[0],
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Department name or code already exists.' });
    }
    return next(error);
  }
}

/**
 * DELETE /api/college/departments/:id
 */
async function deleteDepartment(req, res, next) {
  try {
    const departmentId = Number(req.params.id);
    if (!Number.isInteger(departmentId) || departmentId <= 0) {
      return res.status(400).json({ message: 'Invalid department ID.' });
    }

    const [result] = await pool.query('DELETE FROM departments WHERE department_id = ?', [
      departmentId,
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Department not found.' });
    }

    return res.json({ message: 'Department deleted successfully.' });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getCollegeProfile,
  updateCollegeProfile,
  getAllDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
};
