const pool = require('../config/db');

/**
 * Validates course payload fields.
 */
function validateCourseInput(body) {
  const { course_name, duration, fees } = body;

  if (!course_name || !course_name.trim()) {
    return 'Course name is required.';
  }
  if (!duration || !duration.trim()) {
    return 'Course duration is required.';
  }
  const parsedFees = Number(fees);
  if (fees === undefined || fees === '' || Number.isNaN(parsedFees) || parsedFees < 0) {
    return 'Valid non-negative course fees are required.';
  }
  return null;
}

/**
 * GET /api/courses
 */
async function getAllCourses(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT course_id, course_name, duration, fees, description FROM courses ORDER BY course_id DESC'
    );
    return res.json(rows);
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/courses
 */
async function createCourse(req, res, next) {
  try {
    const validationError = validateCourseInput(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const courseName = req.body.course_name.trim();
    const duration = req.body.duration.trim();
    const fees = Number(req.body.fees);
    const description = req.body.description ? req.body.description.trim() : '';

    const [result] = await pool.query(
      'INSERT INTO courses (course_name, duration, fees, description) VALUES (?, ?, ?, ?)',
      [courseName, duration, fees, description]
    );

    const [rows] = await pool.query(
      'SELECT course_id, course_name, duration, fees, description FROM courses WHERE course_id = ?',
      [result.insertId]
    );

    return res.status(201).json({
      message: 'Course added successfully.',
      course: rows[0],
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'A course with this name already exists.' });
    }
    return next(error);
  }
}

/**
 * PUT /api/courses/:id
 */
async function updateCourse(req, res, next) {
  try {
    const courseId = Number(req.params.id);
    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).json({ message: 'Invalid course ID.' });
    }

    const validationError = validateCourseInput(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const courseName = req.body.course_name.trim();
    const duration = req.body.duration.trim();
    const fees = Number(req.body.fees);
    const description = req.body.description ? req.body.description.trim() : '';

    const [result] = await pool.query(
      'UPDATE courses SET course_name = ?, duration = ?, fees = ?, description = ? WHERE course_id = ?',
      [courseName, duration, fees, description, courseId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    const [rows] = await pool.query(
      'SELECT course_id, course_name, duration, fees, description FROM courses WHERE course_id = ?',
      [courseId]
    );

    return res.json({
      message: 'Course updated successfully.',
      course: rows[0],
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'A course with this name already exists.' });
    }
    return next(error);
  }
}

/**
 * DELETE /api/courses/:id
 */
async function deleteCourse(req, res, next) {
  try {
    const courseId = Number(req.params.id);
    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).json({ message: 'Invalid course ID.' });
    }

    const [result] = await pool.query('DELETE FROM courses WHERE course_id = ?', [courseId]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    return res.json({ message: 'Course deleted successfully.' });
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({
        message: 'Cannot delete this course because one or more students are enrolled in it.',
      });
    }
    return next(error);
  }
}

module.exports = {
  getAllCourses,
  createCourse,
  updateCourse,
  deleteCourse,
};
