const express = require('express');
const router = express.Router();
const { getUsers, updateUserRole } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/rbacMiddleware');

router.get('/', protect, requireRole('admin'), getUsers);
router.put('/:id/role', protect, requireRole('admin'), updateUserRole);

module.exports = router;
