// filename: backend/controllers/cartController.js — Cart operations controller (mostly handled in frontend Redux)
const Product = require('../models/Product');

// Get cart items with updated product info (for syncing frontend cart with backend data)
const getCartItems = async (req, res) => {
  try {
    const { items } = req.body; // Array of {productId, quantity}

    if (!items || !Array.isArray(items)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid cart items format'
      });
    }

    // Get product IDs from cart items
    const productIds = items.map(item => item.productId);
    
    // Fetch current product data from database
    const products = await Product.find({
      _id: { $in: productIds }
    }).populate('category', 'name slug');

    // Build response with current product data and requested quantities
    const cartItems = products.map(product => {
      const cartItem = items.find(item => item.productId === product._id.toString());
      return {
        productId: product._id,
        name: product.name,
        price: product.price,
        image: product.images[0] || null,
        stock: product.stock,
        isAvailable: product.isAvailable,
        quantity: cartItem ? cartItem.quantity : 0,
        category: product.category
      };
    });

    // Calculate totals
    const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    res.json({
      success: true,
      items: cartItems,
      totalQuantity,
      totalPrice: Math.round(totalPrice * 100) / 100 // Round to 2 decimal places
    });
  } catch (error) {
    console.error('Get cart items error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching cart items'
    });
  }
};

// Validate cart items before checkout
const validateCart = async (req, res) => {
  try {
    const { items } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Cart is empty'
      });
    }

    const validationErrors = [];
    const validatedItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      
      if (!product) {
        validationErrors.push(`Product ${item.productId} not found`);
        continue;
      }

      if (!product.isAvailable) {
        validationErrors.push(`${product.name} is currently unavailable`);
        continue;
      }

      if (product.stock < item.quantity) {
        validationErrors.push(`${product.name} has only ${product.stock} items in stock`);
        continue;
      }

      validatedItems.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        subtotal: product.price * item.quantity
      });
    }

    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cart validation failed',
        errors: validationErrors
      });
    }

    const total = validatedItems.reduce((sum, item) => sum + item.subtotal, 0);

    res.json({
      success: true,
      message: 'Cart validated successfully',
      items: validatedItems,
      total: Math.round(total * 100) / 100
    });
  } catch (error) {
    console.error('Validate cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Error validating cart'
    });
  }
};

module.exports = {
  getCartItems,
  validateCart
}; 