const express = require('express');
const router = express.Router();
const {
  semanticSearch,
  askAssistant,
  summarizeDoc,
  generateFAQs
} = require('../controllers/aiController');
const { optionalAuth, protect } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/rbacMiddleware');

router.post('/semantic-search', optionalAuth, semanticSearch);
router.post('/ask', optionalAuth, askAssistant);
router.post('/summarize', optionalAuth, summarizeDoc);
router.post('/generate-faqs', protect, requireRole('admin', 'editor'), generateFAQs);

module.exports = router;
