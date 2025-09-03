// filename: backend/middleware/rateLimiter.js — Rate limiting middleware for authentication endpoints
const rateLimit = require('express-rate-limit');

// Rate limiter for authentication routes (login, register)
const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Maximum 5 attempts per window per IP
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again in 15 minutes.'
  },
  standardHeaders: true, // Return rate limit info in headers
  legacyHeaders: false,
  // Skip successful requests
  skipSuccessfulRequests: true,
  // Custom key generator (can be enhanced to include user ID)
  keyGenerator: (req) => {
    return req.ip;
  }
});

// General API rate limiter (more lenient)
const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Maximum 100 requests per window per IP
  message: {
    success: false,
    message: 'Too many requests. Please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Strict rate limiter for sensitive operations
const strictRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // Maximum 10 requests per hour
  message: {
    success: false,
    message: 'Too many sensitive operations. Please try again in an hour.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

module.exports = {
  authRateLimiter,
  apiRateLimiter,
  strictRateLimiter
};

// Export the default auth rate limiter
module.exports = authRateLimiter; 