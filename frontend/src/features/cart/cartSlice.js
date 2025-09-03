// filename: frontend/src/features/cart/cartSlice.js — Cart slice with localStorage persistence and calculations
import { createSlice } from '@reduxjs/toolkit';
import toast from 'react-hot-toast';

// Initial state
const initialState = {
  items: [], // [{productId, name, price, quantity, image}]
  totalQuantity: 0,
  totalPrice: 0,
};

// Helper function to calculate totals
const calculateTotals = (items) => {
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  return {
    totalQuantity,
    totalPrice: Math.round(totalPrice * 100) / 100, // Round to 2 decimal places
  };
};

// Cart slice
const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    // Add item to cart
    addItem: (state, action) => {
      const { productId, name, price, image } = action.payload;
      const existingItem = state.items.find(item => item.productId === productId);

      if (existingItem) {
        existingItem.quantity += 1;
        toast.success(`${name} quantity updated`);
      } else {
        state.items.push({
          productId,
          name,
          price,
          quantity: 1,
          image: image || null,
        });
        toast.success(`${name} added to cart`);
      }

      // Recalculate totals
      const totals = calculateTotals(state.items);
      state.totalQuantity = totals.totalQuantity;
      state.totalPrice = totals.totalPrice;
    },

    // Remove item from cart completely
    removeItem: (state, action) => {
      const productId = action.payload;
      const itemToRemove = state.items.find(item => item.productId === productId);
      
      if (itemToRemove) {
        state.items = state.items.filter(item => item.productId !== productId);
        toast.success(`${itemToRemove.name} removed from cart`);
        
        // Recalculate totals
        const totals = calculateTotals(state.items);
        state.totalQuantity = totals.totalQuantity;
        state.totalPrice = totals.totalPrice;
      }
    },

    // Update item quantity
    updateQuantity: (state, action) => {
      const { productId, quantity } = action.payload;
      const existingItem = state.items.find(item => item.productId === productId);

      if (existingItem && quantity > 0) {
        existingItem.quantity = quantity;
        
        // Recalculate totals
        const totals = calculateTotals(state.items);
        state.totalQuantity = totals.totalQuantity;
        state.totalPrice = totals.totalPrice;
      } else if (existingItem && quantity <= 0) {
        // Remove item if quantity is 0 or negative
        state.items = state.items.filter(item => item.productId !== productId);
        toast.success(`${existingItem.name} removed from cart`);
        
        // Recalculate totals
        const totals = calculateTotals(state.items);
        state.totalQuantity = totals.totalQuantity;
        state.totalPrice = totals.totalPrice;
      }
    },

    // Increase item quantity by 1
    incrementQuantity: (state, action) => {
      const productId = action.payload;
      const existingItem = state.items.find(item => item.productId === productId);

      if (existingItem) {
        existingItem.quantity += 1;
        
        // Recalculate totals
        const totals = calculateTotals(state.items);
        state.totalQuantity = totals.totalQuantity;
        state.totalPrice = totals.totalPrice;
      }
    },

    // Decrease item quantity by 1
    decrementQuantity: (state, action) => {
      const productId = action.payload;
      const existingItem = state.items.find(item => item.productId === productId);

      if (existingItem) {
        if (existingItem.quantity > 1) {
          existingItem.quantity -= 1;
        } else {
          // Remove item if quantity becomes 0
          state.items = state.items.filter(item => item.productId !== productId);
          toast.success(`${existingItem.name} removed from cart`);
        }
        
        // Recalculate totals
        const totals = calculateTotals(state.items);
        state.totalQuantity = totals.totalQuantity;
        state.totalPrice = totals.totalPrice;
      }
    },

    // Clear entire cart
    clearCart: (state) => {
      state.items = [];
      state.totalQuantity = 0;
      state.totalPrice = 0;
      toast.success('Cart cleared');
    },

    // Restore cart from localStorage (on app load)
    restoreCart: (state, action) => {
      const savedCart = action.payload;
      if (savedCart && savedCart.items) {
        state.items = savedCart.items;
        
        // Recalculate totals to ensure consistency
        const totals = calculateTotals(state.items);
        state.totalQuantity = totals.totalQuantity;
        state.totalPrice = totals.totalPrice;
      }
    },

    // Update item details (e.g., when product price changes)
    updateItemDetails: (state, action) => {
      const { productId, updates } = action.payload;
      const existingItem = state.items.find(item => item.productId === productId);

      if (existingItem) {
        Object.assign(existingItem, updates);
        
        // Recalculate totals
        const totals = calculateTotals(state.items);
        state.totalQuantity = totals.totalQuantity;
        state.totalPrice = totals.totalPrice;
      }
    },
  },
});

export const {
  addItem,
  removeItem,
  updateQuantity,
  incrementQuantity,
  decrementQuantity,
  clearCart,
  restoreCart,
  updateItemDetails,
} = cartSlice.actions;

// Selectors
export const selectCart = (state) => state.cart;
export const selectCartItems = (state) => state.cart.items;
export const selectCartItemsCount = (state) => state.cart.totalQuantity;
export const selectCartTotal = (state) => state.cart.totalPrice;
export const selectCartItemById = (state, productId) => 
  state.cart.items.find(item => item.productId === productId);

export default cartSlice.reducer; 