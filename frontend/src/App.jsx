// filename: frontend/src/App.jsx — Main App component with routing and authentication setup
import React, { useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { fetchMe } from './features/auth/authSlice'
import { fetchCategories } from './features/categories/categorySlice'
import { restoreCart } from './features/cart/cartSlice'
import { loadCartFromStorage } from './app/store'

// Layout components
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'
import AdminLayout from './components/AdminLayout'

// Pages
import Home from './pages/Home'
import Products from './pages/Products'
import CategoryProducts from './pages/CategoryProducts'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Contact from './pages/Contact'
import About from './pages/About'
import Checkout from './pages/Checkout'
import OrderConfirmation from './pages/OrderConfirmation'
import Favorites from './pages/Favorites'
import Login from './pages/Login'
import Register from './pages/Register'
import MyOrders from './pages/MyOrders'

// Admin pages
import AdminLogin from './pages/Admin/Login'
import AdminDashboard from './pages/Admin/Dashboard'
import AdminCategories from './pages/Admin/Categories'
import AdminProducts from './pages/Admin/Products'
import AdminOrders from './pages/Admin/Orders'
import AdminReports from './pages/Admin/Reports'
import ContactMessages from './pages/Admin/ContactMessages'

function App() {
  const dispatch = useDispatch()

  useEffect(() => {
    // Initialize app on load
    const initializeApp = async () => {
      // Try to restore user session from JWT cookie
      try {
        await dispatch(fetchMe()).unwrap()
      } catch (error) {
        // User not logged in - this is fine
      }

      // Load categories
      dispatch(fetchCategories())

      // Restore cart from localStorage
      const savedCart = loadCartFromStorage()
      if (savedCart) {
        dispatch(restoreCart(savedCart))
      }
    }

    initializeApp()
  }, [dispatch])

  return (
    <div className="App min-h-screen flex flex-col">
      <Routes>
        {/* Admin routes with separate layout */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute requireAuth requireAdmin>
              <AdminLayout>
                <Routes>
                  <Route path="/" element={<AdminDashboard />} />
                  <Route path="/dashboard" element={<AdminDashboard />} />
                  <Route path="/categories" element={<AdminCategories />} />
                  <Route path="/products" element={<AdminProducts />} />
                  <Route path="/orders" element={<AdminOrders />} />
                  <Route path="/reports" element={<AdminReports />} />
                  <Route path="/messages" element={<ContactMessages />} />
                </Routes>
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* Auth routes without main layout */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Public routes with main layout */}
        <Route
          path="/*"
          element={
            <>
              <Navbar />
              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/products" element={<Products />} />
                  <Route path="/category/:categorySlug" element={<CategoryProducts />} />
                  <Route path="/products/:id" element={<ProductDetail />} />
                  <Route path="/cart" element={<Cart />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/about" element={<About />} />
                  <Route 
                    path="/checkout" 
                    element={
                      <ProtectedRoute requireAuth>
                        <Checkout />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/order-confirmation/:orderId" 
                    element={
                      <ProtectedRoute requireAuth>
                        <OrderConfirmation />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/favorites" 
                    element={
                      <ProtectedRoute requireAuth>
                        <Favorites />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/orders" 
                    element={
                      <ProtectedRoute requireAuth>
                        <MyOrders />
                      </ProtectedRoute>
                    } 
                  />
                  {/* Catch all route */}
                  <Route 
                    path="*" 
                    element={
                      <div className="container mx-auto px-4 py-16 text-center">
                        <h1 className="text-4xl font-bold text-gray-900 mb-4">404 - Page Not Found</h1>
                        <p className="text-gray-600 mb-8">The page you're looking for doesn't exist.</p>
                        <a href="/" className="btn btn-primary">Go Home</a>
                      </div>
                    } 
                  />
                </Routes>
              </main>
              <Footer />
            </>
          }
        />
      </Routes>
    </div>
  )
}

export default App 