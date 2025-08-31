const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verify JWT token
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    
    if (!token) {
      return res.status(401).json({ error: 'Access token required' });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid token - user not found' });
    }
    
    if (user.status !== 'active') {
      return res.status(401).json({ error: 'Account is not active' });
    }
    
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired' });
    }
    return res.status(500).json({ error: 'Token verification failed' });
  }
};

// Optional authentication - doesn't fail if no token
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];
    
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId).select('-password');
      
      if (user && user.status === 'active') {
        req.user = user;
      }
    }
    
    next();
  } catch (error) {
    // Ignore token errors for optional auth
    next();
  }
};

// Check if user has required role
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    const userRole = req.user.role;
    const allowedRoles = Array.isArray(roles) ? roles : [roles];
    
    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({ 
        error: 'Insufficient permissions',
        required: allowedRoles,
        current: userRole
      });
    }
    
    next();
  };
};

// Check if user is admin (admin or super_admin)
const requireAdmin = requireRole(['admin', 'super_admin']);

// Check if user is super admin
const requireSuperAdmin = requireRole(['super_admin']);

// Check if user can access survey (owner or admin)
const canAccessSurvey = async (req, res, next) => {
  try {
    const Survey = require('../models/Survey');
    const surveyId = req.params.id || req.params.surveyId;
    
    if (!surveyId) {
      return res.status(400).json({ error: 'Survey ID required' });
    }
    
    const survey = await Survey.findById(surveyId);
    if (!survey) {
      return res.status(404).json({ error: 'Survey not found' });
    }
    
    // Super admin can access all surveys
    if (req.user.role === 'super_admin') {
      req.survey = survey;
      return next();
    }
    
    // Admin can access all surveys
    if (req.user.role === 'admin') {
      req.survey = survey;
      return next();
    }
    
    // Survey creator can access their own surveys
    if (survey.creator.toString() === req.user._id.toString()) {
      req.survey = survey;
      return next();
    }
    
    // Analyst can only view surveys, not modify
    if (req.user.role === 'analyst' && req.method === 'GET') {
      req.survey = survey;
      return next();
    }
    
    return res.status(403).json({ error: 'Access denied to this survey' });
  } catch (error) {
    return res.status(500).json({ error: 'Error checking survey access' });
  }
};

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// Generate refresh token
const generateRefreshToken = (userId) => {
  return jwt.sign(
    { userId, type: 'refresh' },
    process.env.JWT_SECRET,
    { expiresIn: '30d' }
  );
};

// Verify refresh token
const verifyRefreshToken = (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.type !== 'refresh') {
      throw new Error('Invalid token type');
    }
    return decoded;
  } catch (error) {
    throw error;
  }
};

// Rate limiting for sensitive operations
const sensitiveOperationLimit = (req, res, next) => {
  // This could be enhanced with Redis for distributed rate limiting
  // For now, we'll rely on the global rate limiter
  next();
};

module.exports = {
  authenticateToken,
  optionalAuth,
  requireRole,
  requireAdmin,
  requireSuperAdmin,
  canAccessSurvey,
  generateToken,
  generateRefreshToken,
  verifyRefreshToken,
  sensitiveOperationLimit
};