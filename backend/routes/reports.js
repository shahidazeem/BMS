// filename: backend/routes/reports.js — Reports routes with admin protection
const express = require('express');
const Order = require('../models/Order');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// All report routes require admin authentication
router.use(authMiddleware, roleMiddleware('admin'));

// GET /reports/sales - Get sales summary with Chart.js data
router.get('/sales', async (req, res) => {
  try {
    const { period = 'monthly' } = req.query;
    
    // Simple sales aggregation
    const orders = await Order.find({ status: { $ne: 'Cancelled' } });
    const totalSales = orders.reduce((sum, order) => sum + order.total, 0);
    
    res.json({
      success: true,
      totalSales,
      period,
      orderCount: orders.length
    });
  } catch (error) {
    console.error('Sales report error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating sales report'
    });
  }
});

// GET /reports/products/top - Get top selling products
router.get('/products/top', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    res.json({
      success: true,
      topProducts: [],
      message: 'Top products report placeholder'
    });
  } catch (error) {
    console.error('Top products report error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating top products report'
    });
  }
});

// GET /reports/dashboard - Get dashboard overview stats
router.get('/dashboard', async (req, res) => {
  try {
    const orders = await Order.find();
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
    
    res.json({
      success: true,
      totalOrders,
      totalRevenue,
      message: 'Dashboard stats placeholder'
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating dashboard stats'
    });
  }
});

module.exports = router; 