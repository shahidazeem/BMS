// filename: backend/models/Order.js — Order model with items, shipping details, and status tracking
const mongoose = require('mongoose');

// Embedded schema for order items
const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  subtotal: {
    type: Number,
    required: true,
    min: 0
  }
});

// Main order schema
const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Order must belong to a user']
  },
  items: [orderItemSchema],
  shipping: {
    name: {
      type: String,
      required: [true, 'Shipping name is required'],
      trim: true
    },
            email: {
          type: String,
          required: [true, 'Shipping email is required'],
          match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,10})+$/, 'Please enter a valid email']
        },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true
    },
    address: {
      type: String,
      required: [true, 'Shipping address is required'],
      trim: true
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true
    },
    zipCode: {
      type: String,
      required: [true, 'Postal code is required'],
      trim: true
    }
  },
  total: {
    type: Number,
    required: [true, 'Order total is required'],
    min: 0
  },
  paymentMethod: {
    type: String,
    required: [true, 'Payment method is required'],
    enum: ['cash-on-delivery', 'credit-card', 'debit-card', 'easypaisa', 'jazzcash', 'bank-transfer'],
    default: 'cash-on-delivery'
  },
  currency: {
    type: String,
    enum: ['PKR', 'USD'],
    default: 'PKR'
  },
  status: {
    type: String,
    enum: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
    default: 'Pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Validate that total matches sum of item subtotals
orderSchema.pre('save', function(next) {
  const calculatedTotal = this.items.reduce((sum, item) => {
    item.subtotal = item.price * item.quantity;
    return sum + item.subtotal;
  }, 0);
  
  // Allow small floating point differences
  if (Math.abs(this.total - calculatedTotal) > 0.01) {
    return next(new Error('Order total does not match sum of item subtotals'));
  }
  
  next();
});

// Index for faster user order lookups and status filtering
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Order', orderSchema); 