// filename: backend/models/Product.js — Product model with images, stock tracking, and category reference
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [100, 'Product name cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Product description is required'],
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  price: {
    type: Number,
    required: [true, 'Product price is required'],
    min: [0, 'Price cannot be negative'],
    validate: {
      validator: function(value) {
        return Number.isFinite(value) && value >= 0;
      },
      message: 'Price must be a valid positive number'
    }
  },
  // Array of image filenames stored in uploads folder
  images: [{
    type: String,
    required: true
  }],
  stock: {
    type: Number,
    required: [true, 'Stock quantity is required'],
    min: [0, 'Stock cannot be negative'],
    default: 0
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Product category is required']
  },
  // Computed field for availability
  isAvailable: {
    type: Boolean,
    default: function() {
      return this.stock > 0;
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual to get full image URLs
productSchema.virtual('imageUrls').get(function() {
  const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
  return this.images.map(image => `${baseUrl}/uploads/${image}`);
});

// Update isAvailable when stock changes
productSchema.pre('save', function(next) {
  this.isAvailable = this.stock > 0;
  next();
});

// Index for faster category and price filtering
productSchema.index({ category: 1, price: 1 });
productSchema.index({ name: 'text', description: 'text' }); // Text search index

module.exports = mongoose.model('Product', productSchema); 