// filename: frontend/src/app/store.js — Redux store configuration with cart persistence
import { configureStore } from '@reduxjs/toolkit';
import authSlice from '../features/auth/authSlice';
import cartSlice from '../features/cart/cartSlice';
import productsSlice from '../features/products/productSlice';
import categoriesSlice from '../features/categories/categorySlice';
import favoritesSlice from '../features/favorites/favoritesSlice';
import ordersSlice from '../features/orders/ordersSlice';

// Redux store configuration
export const store = configureStore({
  reducer: {
    auth: authSlice,
    cart: cartSlice,
    products: productsSlice,
    categories: categoriesSlice,
    favorites: favoritesSlice,
    orders: ordersSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types for serialization checks
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
  devTools: import.meta.env.NODE_ENV !== 'production',
});

// Subscribe to store changes to persist cart to localStorage
store.subscribe(() => {
  const state = store.getState();
  try {
    // Persist cart state to localStorage
    localStorage.setItem('bakery-cart', JSON.stringify(state.cart));
  } catch (error) {
    console.error('Error saving cart to localStorage:', error);
  }
});

// Load cart from localStorage on app start
const loadCartFromStorage = () => {
  try {
    const savedCart = localStorage.getItem('bakery-cart');
    if (savedCart) {
      const cartData = JSON.parse(savedCart);
      // Dispatch action to restore cart (this will be handled in the component)
      return cartData;
    }
  } catch (error) {
    console.error('Error loading cart from localStorage:', error);
  }
  return null;
};

export { loadCartFromStorage };

export default store; 