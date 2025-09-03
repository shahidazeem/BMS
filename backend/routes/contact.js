// filename: backend/routes/contact.js — Contact form routes
const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const {
  submitContact,
  getContacts,
  getContact,
  updateContactStatus,
  deleteContact,
  getContactStats
} = require('../controllers/contactController');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');

// Contact form validation
const contactValidation = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('phone')
    .optional()
    .isMobilePhone('any')
    .withMessage('Please provide a valid phone number'),
  body('subject')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Subject must be between 5 and 200 characters'),
  body('message')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Message must be between 10 and 2000 characters'),
  body('category')
    .optional()
    .isIn(['general', 'order', 'product', 'complaint', 'suggestion', 'technical'])
    .withMessage('Invalid category')
];

// Public routes
router.post('/', contactValidation, submitContact);

// Admin only routes
router.use(authMiddleware, roleMiddleware('admin'));

router.get('/', getContacts);
router.get('/stats', getContactStats);
router.get('/:id', getContact);
router.put('/:id', updateContactStatus);
router.delete('/:id', deleteContact);

module.exports = router;
