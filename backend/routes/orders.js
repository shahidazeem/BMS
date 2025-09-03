// filename: backend/routes/orders.js — Order routes with authentication
const express = require('express');
const { body } = require('express-validator');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');
const {
  createOrder,
  getUserOrders,
  getOrder,
  getAllOrders,
  updateOrderStatus
} = require('../controllers/orderController');

const router = express.Router();

// Validation rules for order creation
const orderValidation = [
  body('items')
    .isArray({ min: 1 })
    .withMessage('Order must contain at least one item'),
  body('items.*.product')
    .optional()
    .notEmpty()
    .withMessage('Product ID is required'),
  body('items.*.productId')
    .optional()
    .notEmpty()
    .withMessage('Product ID is required'),
  body('items.*.name')
    .notEmpty()
    .withMessage('Product name is required'),
  body('items.*.price')
    .isNumeric()
    .withMessage('Product price must be a number'),
  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1'),
  body('shipping.name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('shipping.email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('shipping.phone')
    .trim()
    .isLength({ min: 10, max: 20 })
    .withMessage('Phone must be between 10 and 20 characters'),
  body('shipping.address')
    .trim()
    .isLength({ min: 5, max: 300 })
    .withMessage('Address must be between 5 and 300 characters'),
  body('shipping.city')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('City must be between 2 and 50 characters'),
  body('shipping.zipCode')
    .trim()
    .isLength({ min: 4, max: 10 })
    .withMessage('Postal code must be between 4 and 10 characters'),
  body('paymentMethod')
    .isIn(['cash-on-delivery', 'credit-card', 'debit-card', 'easypaisa', 'jazzcash', 'bank-transfer'])
    .withMessage('Invalid payment method'),
  body('total')
    .isNumeric()
    .withMessage('Total must be a number'),
  body('currency')
    .optional()
    .isIn(['PKR', 'USD'])
    .withMessage('Currency must be PKR or USD')
];

// Protected routes (authentication required)
router.use(authMiddleware);

// POST /orders - Create new order
router.post('/', orderValidation, createOrder);

// GET /orders - Get user's orders (customer) or all orders (admin)
router.get('/', (req, res) => {
  if (req.user.role === 'admin') {
    return getAllOrders(req, res);
  } else {
    return getUserOrders(req, res);
  }
});

// GET /orders/:id - Get single order
router.get('/:id', getOrder);

// PATCH /orders/:id/status - Update order status (admin only)
router.patch('/:id/status', roleMiddleware('admin'), updateOrderStatus);

module.exports = router; 