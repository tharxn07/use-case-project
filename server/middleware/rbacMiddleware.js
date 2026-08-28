// Role-Based Access Control (RBAC) Middleware

const roleHierarchy = {
  admin: 3,
  editor: 2,
  viewer: 1
};

const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    if (allowedRoles.includes(req.user.role)) {
      return next();
    }

    return res.status(403).json({ 
      message: `Access denied. Requires one of the following roles: [${allowedRoles.join(', ')}]. Current role: ${req.user.role}` 
    });
  };
};

// Check if user has permission to access a document with a given classification
const canAccessClassification = (userRole = 'viewer', classification = 'Public') => {
  switch (classification) {
    case 'Public':
      return true;
    case 'Internal':
      return !!userRole; // Any authenticated user
    case 'Confidential':
      return userRole === 'admin' || userRole === 'editor';
    case 'Restricted':
      return userRole === 'admin';
    default:
      return true;
  }
};

// Filter array of documents according to user's permissions
const filterAuthorizedDocs = (docs = [], userRole = 'viewer') => {
  return docs.filter(doc => canAccessClassification(userRole, doc.classification));
};

module.exports = {
  requireRole,
  canAccessClassification,
  filterAuthorizedDocs,
  roleHierarchy
};
