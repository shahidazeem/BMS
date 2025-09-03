// filename: backend/routes/products.js — Product routes with image upload and admin protection
const express = require('express');
const { body, validationResult } = require('express-validator');
const Product = require('../models/Product');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');
const { uploadSingle } = require('../middleware/upload');

const router = express.Router();

// Validation rules
const productValidation = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Product name must be between 2 and 100 characters'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Product description must be between 10 and 1000 characters'),
  body('price')
    .isNumeric()
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('category')
    .notEmpty()
    .withMessage('Category is required'),
  body('stock')
    .isInt({ min: 0 })
    .withMessage('Stock must be a non-negative integer')
];

// Public routes
// GET /products - Get all products with filtering and search
router.get('/', async (req, res) => {
  try {
    const { search, category, page = 1, limit = 10, sort = 'createdAt' } = req.query;
    
    // Build query
    let query = {};
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (category) {
      query.category = category;
    }
    
    // Execute query with pagination
    const products = await Product.find(query)
      .populate('category', 'name')
      .sort({ [sort]: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Product.countDocuments(query);
    
    res.json({
      success: true,
      products,
      pagination: {
        page: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching products'
    });
  }
});

// GET /products/featured - Get featured products
router.get('/featured', async (req, res) => {
  try {
    const products = await Product.find({ stock: { $gt: 0 } })
      .populate('category', 'name')
      .sort({ createdAt: -1 })
      .limit(8);
    
    res.json({
      success: true,
      products
    });
  } catch (error) {
    console.error('Get featured products error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching featured products'
    });
  }
});

// GET /products/:id - Get single product
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('category', 'name');
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }
    
    res.json({
      success: true,
      product
    });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching product'
    });
  }
});

// Protected admin routes
// POST /products - Create product with image upload (admin only)
router.post('/', 
  authMiddleware, 
  roleMiddleware('admin'), 
  uploadSingle,
  productValidation, 
  async (req, res) => {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { name, description, price, category, stock } = req.body;

      // Check if product with same name already exists
      const existingProduct = await Product.findOne({ name });
      if (existingProduct) {
        return res.status(400).json({
          success: false,
          message: 'Product with this name already exists'
        });
      }

      const productData = {
        name,
        description,
        price: parseFloat(price),
        category,
        stock: parseInt(stock)
      };

      // Add image path if file was uploaded
      if (req.file) {
        productData.image = `/uploads/${req.file.filename}`;
      }

      const product = new Product(productData);
      await product.save();

      // Populate category before sending response
      await product.populate('category', 'name');

      res.status(201).json({
        success: true,
        message: 'Product created successfully',
        product
      });
    } catch (error) {
      console.error('Create product error:', error);
      res.status(500).json({
        success: false,
        message: 'Error creating product'
      });
    }
  }
);

// PUT /products/:id - Update product (admin only)
router.put('/:id', 
  authMiddleware, 
  roleMiddleware('admin'), 
  uploadSingle,
  productValidation, 
  async (req, res) => {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { name, description, price, category, stock } = req.body;

      // Check if another product with same name exists (excluding current one)
      const existingProduct = await Product.findOne({ name, _id: { $ne: req.params.id } });
      if (existingProduct) {
        return res.status(400).json({
          success: false,
          message: 'Product with this name already exists'
        });
      }

      const updateData = {
        name,
        description,
        price: parseFloat(price),
        category,
        stock: parseInt(stock)
      };

      // Add image path if new file was uploaded
      if (req.file) {
        updateData.image = `/uploads/${req.file.filename}`;
      }

      const product = await Product.findByIdAndUpdate(
        req.params.id,
        updateData,
        { new: true, runValidators: true }
      ).populate('category', 'name');

      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }

      res.json({
        success: true,
        message: 'Product updated successfully',
        product
      });
    } catch (error) {
      console.error('Update product error:', error);
      res.status(500).json({
        success: false,
        message: 'Error updating product'
      });
    }
  }
);

// DELETE /products/:id - Delete product (admin only)
router.delete('/:id', authMiddleware, roleMiddleware('admin'), async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting product'
    });
  }
});

module.exports = router; 