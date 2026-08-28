const jwt = require('jsonwebtoken');
const { UserRepo } = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }

  try {
    const secret = process.env.JWT_SECRET || 'enterprise_knowledge_hub_super_secret_jwt_key_2026';
    const decoded = jwt.verify(token, secret);
    const user = await UserRepo.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ message: 'Not authorized, user not found' });
    }

    req.user = {
      id: user._id || user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      title: user.title,
      avatar: user.avatar
    };

    next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, token failed or expired' });
  }
};

// Optional auth (populates req.user if token is present, but doesn't block unauthenticated)
const optionalAuth = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next();
  }

  try {
    const secret = process.env.JWT_SECRET || 'enterprise_knowledge_hub_super_secret_jwt_key_2026';
    const decoded = jwt.verify(token, secret);
    const user = await UserRepo.findById(decoded.id);
    if (user) {
      req.user = {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        title: user.title,
        avatar: user.avatar
      };
    }
  } catch (err) {
    // Ignore invalid optional token
  }
  next();
};

module.exports = { protect, optionalAuth };
