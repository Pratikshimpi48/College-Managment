const express = require('express');
const authenticateToken = require('../middleware/authMiddleware');
const {
  getAllDocuments,
  createDocument,
  updateDocument,
  deleteDocument,
} = require('../controllers/documentController');

const router = express.Router();

router.use(authenticateToken);
router.get('/', getAllDocuments);
router.post('/', createDocument);
router.put('/:id', updateDocument);
router.delete('/:id', deleteDocument);

module.exports = router;
