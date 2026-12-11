const express = require('express');
const authenticateToken = require('../middleware/authMiddleware');
const {
  getAllAdmissions,
  getAdmissionById,
  createAdmission,
  updateAdmission,
  deleteAdmission,
} = require('../controllers/admissionController');

const router = express.Router();

router.use(authenticateToken);
router.get('/', getAllAdmissions);
router.get('/:id', getAdmissionById);
router.post('/', createAdmission);
router.put('/:id', updateAdmission);
router.delete('/:id', deleteAdmission);

module.exports = router;
