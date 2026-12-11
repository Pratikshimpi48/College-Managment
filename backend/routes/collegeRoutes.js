const express = require('express');
const authenticateToken = require('../middleware/authMiddleware');
const {
  getCollegeProfile,
  updateCollegeProfile,
  getAllDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} = require('../controllers/collegeController');

const router = express.Router();

router.use(authenticateToken);
router.get('/profile', getCollegeProfile);
router.put('/profile', updateCollegeProfile);
router.get('/departments', getAllDepartments);
router.post('/departments', createDepartment);
router.put('/departments/:id', updateDepartment);
router.delete('/departments/:id', deleteDepartment);

module.exports = router;
