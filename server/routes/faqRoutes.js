const express = require('express');
const router = express.Router();
const { getFAQs, createFAQ, voteFAQ, deleteFAQ } = require('../controllers/faqController');
const { protect } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/rbacMiddleware');
const { logAudit } = require('../middleware/auditMiddleware');

router.get('/', getFAQs);
router.post('/:id/vote', voteFAQ);

router.post(
  '/',
  protect,
  requireRole('admin', 'editor'),
  logAudit('CREATE_FAQ', 'FAQ'),
  createFAQ
);

router.delete(
  '/:id',
  protect,
  requireRole('admin', 'editor'),
  logAudit('DELETE_FAQ', 'FAQ'),
  deleteFAQ
);

module.exports = router;
