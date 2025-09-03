// filename: backend/middleware/roleMiddleware.js — Role-based authorization middleware for admin access
const roleMiddleware = (requiredRole) => {
  return (req, res, next) => {
    // Ensure user is authenticated (should be called after authMiddleware)
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Check if user has the required role
    if (req.user.role !== requiredRole) {
      return res.status(403).json({
        success: false,
        message: `Access denied. ${requiredRole} role required.`
      });
    }

    // User has the required role, proceed to next middleware
    next();
  };
};

// Specific middleware for admin-only routes
const adminOnly = roleMiddleware('admin');

module.exports = {
  roleMiddleware,
  adminOnly
}; 