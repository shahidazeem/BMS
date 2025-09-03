// filename: backend/controllers/favoriteController.js — Favorites controller with toggle functionality
const User = require('../models/User');
const Product = require('../models/Product');

// Get user's favorites with product details
const getFavorites = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate({
        path: 'favorites',
        populate: {
          path: 'category',
          select: 'name slug'
        }
      });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      favorites: user.favorites,
      count: user.favorites.length
    });
  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching favorites'
    });
  }
};

// Add product to favorites
const addFavorite = async (req, res) => {
  try {
    const { productId } = req.params;
    const userId = req.user._id;

    // Verify product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check if already in favorites
    const user = await User.findById(userId);
    if (user.favorites.includes(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Product already in favorites'
      });
    }

    // Add to favorites using $addToSet to prevent duplicates
    await User.findByIdAndUpdate(
      userId,
      { $addToSet: { favorites: productId } },
      { new: true }
    );

    res.json({
      success: true,
      message: 'Product added to favorites'
    });
  } catch (error) {
    console.error('Add favorite error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding to favorites'
    });
  }
};

// Remove product from favorites
const removeFavorite = async (req, res) => {
  try {
    const { productId } = req.params;
    const userId = req.user._id;

    // Remove from favorites
    const result = await User.findByIdAndUpdate(
      userId,
      { $pull: { favorites: productId } },
      { new: true }
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'Product removed from favorites'
    });
  } catch (error) {
    console.error('Remove favorite error:', error);
    res.status(500).json({
      success: false,
      message: 'Error removing from favorites'
    });
  }
};

// Toggle favorite status (add if not present, remove if present)
const toggleFavorite = async (req, res) => {
  try {
    const { productId } = req.params;
    const userId = req.user._id;

    // Verify product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Find user and check if product is in favorites
    const user = await User.findById(userId);
    const isFavorited = user.favorites.includes(productId);

    let result;
    let message;

    if (isFavorited) {
      // Remove from favorites
      result = await User.findByIdAndUpdate(
        userId,
        { $pull: { favorites: productId } },
        { new: true }
      );
      message = 'Product removed from favorites';
    } else {
      // Add to favorites
      result = await User.findByIdAndUpdate(
        userId,
        { $addToSet: { favorites: productId } },
        { new: true }
      );
      message = 'Product added to favorites';
    }

    res.json({
      success: true,
      message,
      isFavorited: !isFavorited, // Return new state
      favoritesCount: result.favorites.length
    });
  } catch (error) {
    console.error('Toggle favorite error:', error);
    res.status(500).json({
      success: false,
      message: 'Error toggling favorite'
    });
  }
};

// Check if product is favorited by current user
const checkFavorite = async (req, res) => {
  try {
    const { productId } = req.params;
    const userId = req.user._id;

    const user = await User.findById(userId);
    const isFavorited = user.favorites.includes(productId);

    res.json({
      success: true,
      isFavorited
    });
  } catch (error) {
    console.error('Check favorite error:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking favorite status'
    });
  }
};

module.exports = {
  getFavorites,
  addFavorite,
  removeFavorite,
  toggleFavorite,
  checkFavorite
}; 