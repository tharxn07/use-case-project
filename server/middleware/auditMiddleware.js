const { AuditLogRepo } = require('../models/AuditLog');

const logAudit = (action, resourceType) => {
  return async (req, res, next) => {
    // Capture the original end/json to log after response succeeds
    const originalJson = res.json;
    res.json = function (data) {
      res.json = originalJson;
      const result = res.json.apply(this, arguments);

      // Asynchronously log action if successful (2xx status)
      if (res.statusCode >= 200 && res.statusCode < 300) {
        const user = req.user || { id: 'anonymous', name: 'Anonymous User', role: 'guest' };
        const resourceId = req.params.id || data?._id || data?.id || '';
        const resourceTitle = data?.title || data?.question || req.body?.title || req.body?.question || '';
        const ip = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';

        AuditLogRepo.create({
          user: {
            id: user.id,
            name: user.name,
            role: user.role
          },
          action,
          resourceType,
          resourceId,
          resourceTitle,
          details: `${user.name} (${user.role}) performed ${action} on ${resourceType}${resourceTitle ? ` "${resourceTitle}"` : ''}`,
          ip: String(ip).replace('::ffff:', '')
        }).catch(err => console.error('Audit logging error:', err));
      }

      return result;
    };

    next();
  };
};

module.exports = { logAudit };
