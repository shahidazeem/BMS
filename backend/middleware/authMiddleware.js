// filename: backend/middleware/authMiddleware.js — JWT authentication middleware reading from HttpOnly cookies
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware to verify JWT token from HttpOnly cookie
const authMiddleware = async (req, res, next) => {
  try {
    // Extract JWT from HttpOnly cookie (not from Authorization header)
    const token = req.cookies.accessToken;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'bakery-secret-key');
    
    // Find user by ID from token payload
    const user = await User.findById(decoded.userId).select('-passwordHash');
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token. User not found.'
      });
    }

    // Attach user to request object for use in protected routes
    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error.message);
    
    // Handle specific JWT errors
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token.'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired. Please login again.'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Token verification failed.'
    });
  }
};

// Middleware to check user role (must be used after authMiddleware)
const roleMiddleware = (requiredRole) => {
  return (req, res, next) => {
    try {
      // Check if user exists (should be attached by authMiddleware)
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required.'
        });
      }

      // Check if user has the required role
      if (req.user.role !== requiredRole) {
        return res.status(403).json({
          success: false,
          message: `Access denied. ${requiredRole} role required.`
        });
      }

      next();
    } catch (error) {
      console.error('Role middleware error:', error.message);
      res.status(500).json({
        success: false,
        message: 'Role verification failed.'
      });
    }
  };
};

module.exports = { authMiddleware, roleMiddleware }; 