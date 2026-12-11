const express = require('express');
const authenticateToken = require('../middleware/authMiddleware');
const { getReportSummary } = require('../controllers/reportController');

const router = express.Router();

router.use(authenticateToken);
router.get('/summary', getReportSummary);

module.exports = router;
