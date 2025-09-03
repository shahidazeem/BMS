// filename: backend/routes/users.js — User routes with authentication and profile management
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');

// @route   GET /api/users/count
// @desc    Get total user count (admin only)
// @access  Private/Admin
router.get('/count', authMiddleware, roleMiddleware('admin'), async (req, res) => {
  try {
    const count = await User.countDocuments({ role: 'customer' });
    res.json({ success: true, count });
  } catch (error) {
    console.error('Get user count error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user count'
    });
  }
});

module.exports = router; 