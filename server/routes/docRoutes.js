const express = require('express');
const router = express.Router();
const {
  getDocuments,
  getDocumentById,
  createDocument,
  updateDocument,
  deleteDocument,
  uploadAndIngest,
  exportDocument
} = require('../controllers/docController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/rbacMiddleware');
const { logAudit } = require('../middleware/auditMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/', optionalAuth, getDocuments);
router.get('/:id/export', optionalAuth, exportDocument);
router.get('/:id', optionalAuth, getDocumentById);

router.post(
  '/',
  protect,
  requireRole('admin', 'editor'),
  logAudit('CREATE_DOCUMENT', 'Document'),
  createDocument
);

// Must be declared before /:id routes to avoid `upload-ingest` matching as an id param
router.post(
  '/upload-ingest',
  protect,
  requireRole('admin', 'editor'),
  upload.single('file'),
  logAudit('UPLOAD_DOCUMENT', 'Document'),
  uploadAndIngest
);

router.put(
  '/:id',
  protect,
  requireRole('admin', 'editor'),
  logAudit('UPDATE_DOCUMENT', 'Document'),
  updateDocument
);

router.delete(
  '/:id',
  protect,
  requireRole('admin'),
  logAudit('DELETE_DOCUMENT', 'Document'),
  deleteDocument
);

module.exports = router;
