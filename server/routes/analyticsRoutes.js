const express = require('express');
const router = express.Router();
const { getDashboardAnalytics, getAuditLogs } = require('../controllers/analyticsController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/rbacMiddleware');

router.get('/dashboard', optionalAuth, getDashboardAnalytics);
router.get('/audit-logs', protect, requireRole('admin'), getAuditLogs);

module.exports = router;
