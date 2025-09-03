// filename: backend/routes/favorites.js — Favorites routes with authentication
const express = require('express');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// GET /favorites - Get user's favorites
router.get('/', async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('favorites', 'name price image');
    res.json({
      success: true,
      favorites: user.favorites
    });
  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching favorites'
    });
  }
});

// POST /favorites/:productId - Add product to favorites
router.post('/:productId', async (req, res) => {
  try {
    const { productId } = req.params;
    
    const user = await User.findById(req.user._id);
    
    if (user.favorites.includes(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Product already in favorites'
      });
    }
    
    user.favorites.push(productId);
    await user.save();
    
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
});

// DELETE /favorites/:productId - Remove product from favorites
router.delete('/:productId', async (req, res) => {
  try {
    const { productId } = req.params;
    
    const user = await User.findById(req.user._id);
    user.favorites = user.favorites.filter(id => id.toString() !== productId);
    await user.save();
    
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
});

// PUT /favorites/:productId/toggle - Toggle favorite status
router.put('/:productId/toggle', async (req, res) => {
  try {
    const { productId } = req.params;
    
    const user = await User.findById(req.user._id);
    const isInFavorites = user.favorites.includes(productId);
    
    if (isInFavorites) {
      user.favorites = user.favorites.filter(id => id.toString() !== productId);
    } else {
      user.favorites.push(productId);
    }
    
    await user.save();
    
    res.json({
      success: true,
      message: isInFavorites ? 'Product removed from favorites' : 'Product added to favorites',
      isFavorite: !isInFavorites
    });
  } catch (error) {
    console.error('Toggle favorite error:', error);
    res.status(500).json({
      success: false,
      message: 'Error toggling favorite'
    });
  }
});

// GET /favorites/:productId/check - Check if product is in favorites
router.get('/:productId/check', async (req, res) => {
  try {
    const { productId } = req.params;
    
    const user = await User.findById(req.user._id);
    const isFavorite = user.favorites.includes(productId);
    
    res.json({
      success: true,
      isFavorite
    });
  } catch (error) {
    console.error('Check favorite error:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking favorite status'
    });
  }
});

module.exports = router; 