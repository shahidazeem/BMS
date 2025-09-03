// filename: frontend/src/components/ProtectedRoute.jsx — Protected route component with auth and role checking
import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import { fetchMe } from '../features/auth/authSlice';

const ProtectedRoute = ({ children, requireAuth = true, requireAdmin = false }) => {
  const dispatch = useDispatch();
  const location = useLocation();
  const { isAuthenticated, user, isLoading } = useSelector(state => state.auth);

  useEffect(() => {
    // Try to fetch user if not authenticated and not currently loading
    if (!isAuthenticated && !isLoading) {
      dispatch(fetchMe());
    }
  }, [dispatch, isAuthenticated, isLoading]);

  // Show loading while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner w-8 h-8"></div>
      </div>
    );
  }

  // Check authentication requirement
  if (requireAuth && !isAuthenticated) {
    // Redirect to login with return URL
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check admin requirement
  if (requireAdmin && (!isAuthenticated || user?.role !== 'admin')) {
    // Redirect to home or admin login
    return <Navigate to="/admin/login" replace />;
  }

  // Render children if all checks pass
  return children;
};

export default ProtectedRoute; 