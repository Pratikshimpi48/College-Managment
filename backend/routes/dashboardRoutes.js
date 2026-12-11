const express = require('express');
const authenticateToken = require('../middleware/authMiddleware');
const { getStats } = require('../controllers/dashboardController');

const router = express.Router();

router.use(authenticateToken);
router.get('/stats', getStats);

module.exports = router;
