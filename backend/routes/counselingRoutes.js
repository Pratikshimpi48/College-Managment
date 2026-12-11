const express = require('express');
const authenticateToken = require('../middleware/authMiddleware');
const {
  getAllSessions,
  createSession,
  updateSession,
  deleteSession,
} = require('../controllers/counselingController');

const router = express.Router();

router.use(authenticateToken);
router.get('/', getAllSessions);
router.post('/', createSession);
router.put('/:id', updateSession);
router.delete('/:id', deleteSession);

module.exports = router;
