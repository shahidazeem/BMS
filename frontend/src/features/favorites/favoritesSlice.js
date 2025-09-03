// filename: frontend/src/features/favorites/favoritesSlice.js — Favorites slice with optimistic updates and backend sync
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/api';
import toast from 'react-hot-toast';

// Initial state
const initialState = {
  items: [], // Array of product IDs that are favorited
  products: [], // Full product objects for favorites
  isLoading: false,
  error: null,
};

// Async thunks for favorites operations

// Fetch user's favorites
export const fetchFavorites = createAsyncThunk(
  'favorites/fetchFavorites',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/favorites');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch favorites');
    }
  }
);

// Toggle favorite status (optimistic update)
export const toggleFavorite = createAsyncThunk(
  'favorites/toggleFavorite',
  async (productId, { getState, rejectWithValue }) => {
    const state = getState();
    const isCurrentlyFavorited = state.favorites.items.includes(productId);
    
    try {
      const response = await api.put(`/favorites/${productId}/toggle`);
      return {
        productId,
        isFavorited: response.data.isFavorited,
        favoritesCount: response.data.favoritesCount,
      };
    } catch (error) {
      // Return current state for rollback
      return rejectWithValue({
        productId,
        wasOptimistic: true,
        originalState: isCurrentlyFavorited,
        message: error.response?.data?.message || 'Failed to update favorite',
      });
    }
  }
);

// Add to favorites
export const addFavorite = createAsyncThunk(
  'favorites/addFavorite',
  async (productId, { rejectWithValue }) => {
    try {
      const response = await api.post(`/favorites/${productId}`);
      toast.success('Added to favorites');
      return { productId };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to add favorite';
      toast.error(message);
      return rejectWithValue({ productId, message });
    }
  }
);

// Remove from favorites
export const removeFavorite = createAsyncThunk(
  'favorites/removeFavorite',
  async (productId, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/favorites/${productId}`);
      toast.success('Removed from favorites');
      return { productId };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to remove favorite';
      toast.error(message);
      return rejectWithValue({ productId, message });
    }
  }
);

// Favorites slice
const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    // Clear favorites (on logout)
    clearFavorites: (state) => {
      state.items = [];
      state.products = [];
      state.error = null;
    },
    
    // Optimistically add favorite (before API call)
    optimisticAddFavorite: (state, action) => {
      const productId = action.payload;
      if (!state.items.includes(productId)) {
        state.items.push(productId);
      }
    },
    
    // Optimistically remove favorite (before API call)
    optimisticRemoveFavorite: (state, action) => {
      const productId = action.payload;
      state.items = state.items.filter(id => id !== productId);
      state.products = state.products.filter(product => product._id !== productId);
    },
    
    // Clear error
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch favorites
      .addCase(fetchFavorites.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchFavorites.fulfilled, (state, action) => {
        state.isLoading = false;
        state.products = action.payload.favorites || [];
        state.items = action.payload.favorites?.map(product => product._id) || [];
        state.error = null;
      })
      .addCase(fetchFavorites.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Toggle favorite (optimistic)
      .addCase(toggleFavorite.pending, (state, action) => {
        const productId = action.meta.arg;
        const isCurrentlyFavorited = state.items.includes(productId);
        
        // Optimistic update
        if (isCurrentlyFavorited) {
          state.items = state.items.filter(id => id !== productId);
          state.products = state.products.filter(product => product._id !== productId);
        } else {
          state.items.push(productId);
        }
      })
      .addCase(toggleFavorite.fulfilled, (state, action) => {
        const { productId, isFavorited } = action.payload;
        
        // Ensure state matches server response
        if (isFavorited && !state.items.includes(productId)) {
          state.items.push(productId);
        } else if (!isFavorited && state.items.includes(productId)) {
          state.items = state.items.filter(id => id !== productId);
          state.products = state.products.filter(product => product._id !== productId);
        }
        
        state.error = null;
      })
      .addCase(toggleFavorite.rejected, (state, action) => {
        const { productId, wasOptimistic, originalState, message } = action.payload;
        
        // Rollback optimistic update
        if (wasOptimistic) {
          if (originalState && !state.items.includes(productId)) {
            state.items.push(productId);
          } else if (!originalState && state.items.includes(productId)) {
            state.items = state.items.filter(id => id !== productId);
          }
        }
        
        state.error = message;
        toast.error(message);
      })
      
      // Add favorite
      .addCase(addFavorite.fulfilled, (state, action) => {
        const { productId } = action.payload;
        if (!state.items.includes(productId)) {
          state.items.push(productId);
        }
        state.error = null;
      })
      .addCase(addFavorite.rejected, (state, action) => {
        const { productId } = action.payload;
        // Remove from optimistic state
        state.items = state.items.filter(id => id !== productId);
        state.error = action.payload.message;
      })
      
      // Remove favorite
      .addCase(removeFavorite.fulfilled, (state, action) => {
        const { productId } = action.payload;
        state.items = state.items.filter(id => id !== productId);
        state.products = state.products.filter(product => product._id !== productId);
        state.error = null;
      })
      .addCase(removeFavorite.rejected, (state, action) => {
        const { productId } = action.payload;
        // Add back to optimistic state
        if (!state.items.includes(productId)) {
          state.items.push(productId);
        }
        state.error = action.payload.message;
      });
  },
});

export const {
  clearFavorites,
  optimisticAddFavorite,
  optimisticRemoveFavorite,
  clearError,
} = favoritesSlice.actions;

// Selectors
export const selectFavorites = (state) => state.favorites;
export const selectFavoriteItems = (state) => state.favorites.items;
export const selectFavoriteProducts = (state) => state.favorites.products;
export const selectFavoritesLoading = (state) => state.favorites.isLoading;
export const selectIsFavorited = (state, productId) => 
  state.favorites.items.includes(productId);
export const selectFavoritesCount = (state) => state.favorites.items.length;

export default favoritesSlice.reducer; 