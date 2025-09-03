// filename: frontend/src/api/api.js — Axios instance with credentials for JWT cookie authentication
import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  withCredentials: true, // Essential for sending HttpOnly cookies
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // You can add auth headers here if needed
    // For now, we rely on HttpOnly cookies
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for global error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle common error responses
    if (error.response?.status === 401) {
      // Token expired or invalid - handled by auth slice
      console.log('Authentication error - user will be logged out');
    }
    
    if (error.response?.status === 403) {
      console.log('Permission denied');
    }

    if (error.response?.status >= 500) {
      console.error('Server error:', error.response.data?.message || 'Internal server error');
    }

    return Promise.reject(error);
  }
);

export default api; 