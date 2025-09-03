// filename: frontend/src/pages/Admin/Dashboard.jsx — Admin dashboard with analytics and overview
import React, { useEffect, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { 
  ShoppingCartIcon, 
  UserGroupIcon, 
  CurrencyDollarIcon,
  ChartBarIcon,
  //TrendingUpIcon,
  EyeIcon
} from '@heroicons/react/24/outline'
import { fetchOrders } from '../../features/orders/ordersSlice'
import { fetchProducts } from '../../features/products/productSlice'
import api from '../../api/api'

const Dashboard = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { orders, loading: ordersLoading } = useSelector(state => state.orders)
  const { products } = useSelector(state => state.products)
  
  const [analytics, setAnalytics] = useState({
    totalSales: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalCustomers: 0,
    recentOrders: [],
    topProducts: [],
    salesThisMonth: 0,
    ordersThisMonth: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true)
      try {
        // Fetch orders and products
        await Promise.all([
          dispatch(fetchOrders()),
          dispatch(fetchProducts())
        ])

        // Fetch analytics data
        const [salesRes, customersRes] = await Promise.all([
          api.get('/reports/sales?period=all'),
          api.get('/users/count')
        ])

        // Calculate analytics
        const now = new Date()
        const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1)
        
        const recentOrders = orders.slice(0, 5)
        const ordersThisMonth = orders.filter(order => new Date(order.createdAt) >= thisMonth)
        const salesThisMonth = ordersThisMonth.reduce((sum, order) => sum + order.total, 0)

        setAnalytics({
          totalSales: salesRes.data.totalSales || 0,
          totalOrders: orders.length,
          totalProducts: products.length,
          totalCustomers: customersRes.data.count || 0,
          recentOrders,
          salesThisMonth,
          ordersThisMonth: ordersThisMonth.length
        })
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [dispatch, orders.length, products.length])

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount)
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusColor = (status) => {
    const colors = {
      'Pending': 'bg-yellow-100 text-yellow-800',
      'Processing': 'bg-blue-100 text-blue-800',
      'Shipped': 'bg-purple-100 text-purple-800',
      'Delivered': 'bg-green-100 text-green-800',
      'Cancelled': 'bg-red-100 text-red-800'
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  if (loading || ordersLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome back! Here's what's happening with your bakery.</p>
        </div>
        <div className="text-sm text-gray-500">
          Last updated: {new Date().toLocaleTimeString()}
        </div>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Sales */}
        <div className="bg-gradient-to-r from-green-400 to-green-600 rounded-xl shadow-lg text-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Total Sales</p>
              <p className="text-3xl font-bold">{formatCurrency(analytics.totalSales)}</p>
              <p className="text-green-100 text-sm mt-1">
                {formatCurrency(analytics.salesThisMonth)} this month
              </p>
            </div>
            <div className="bg-green-500 bg-opacity-30 rounded-full p-3">
              <CurrencyDollarIcon className="h-8 w-8" />
            </div>
          </div>
        </div>

        {/* Total Orders */}
        <div className="bg-gradient-to-r from-blue-400 to-blue-600 rounded-xl shadow-lg text-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Total Orders</p>
              <p className="text-3xl font-bold">{analytics.totalOrders}</p>
              <p className="text-blue-100 text-sm mt-1">
                {analytics.ordersThisMonth} this month
              </p>
            </div>
            <div className="bg-blue-500 bg-opacity-30 rounded-full p-3">
              <ShoppingCartIcon className="h-8 w-8" />
            </div>
          </div>
        </div>

        {/* Total Products */}
        <div className="bg-gradient-to-r from-purple-400 to-purple-600 rounded-xl shadow-lg text-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">Total Products</p>
              <p className="text-3xl font-bold">{analytics.totalProducts}</p>
              <p className="text-purple-100 text-sm mt-1">
                Active inventory
              </p>
            </div>
            <div className="bg-purple-500 bg-opacity-30 rounded-full p-3">
              <ChartBarIcon className="h-8 w-8" />
            </div>
          </div>
        </div>

        {/* Total Customers */}
        <div className="bg-gradient-to-r from-orange-400 to-orange-600 rounded-xl shadow-lg text-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm font-medium">Total Customers</p>
              <p className="text-3xl font-bold">{analytics.totalCustomers}</p>
              <p className="text-orange-100 text-sm mt-1">
                Registered users
              </p>
            </div>
            <div className="bg-orange-500 bg-opacity-30 rounded-full p-3">
              <UserGroupIcon className="h-8 w-8" />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="bg-white rounded-xl shadow-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Recent Orders</h2>
                        <Link 
              to="/admin/orders"
              className="text-orange-600 hover:text-orange-700 font-medium text-sm flex items-center"
            >
              View All Orders
              {/* <TrendingUpIcon className="h-4 w-4 ml-1" /> */}
            </Link>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Order ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {analytics.recentOrders.length > 0 ? (
                analytics.recentOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      #{order._id.slice(-8)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {order.shipping.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {order.shipping.email}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {formatCurrency(order.total)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button 
                        onClick={() => navigate(`/admin/orders`)}
                        className="text-orange-600 hover:text-orange-900 mr-3"
                        title="View Order Details"
                      >
                        <EyeIcon className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                    No recent orders found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <Link 
              to="/admin/products" 
              className="block w-full btn btn-primary text-center"
            >
              Add New Product
            </Link>
            <Link 
              to="/admin/categories" 
              className="block w-full btn btn-outline text-center"
            >
              Add Category
            </Link>
            <Link 
              to="/admin/reports" 
              className="block w-full btn btn-secondary text-center"
            >
              View Reports
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">System Status</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Database</span>
              <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                Online
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">API Server</span>
              <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                Running
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">File Storage</span>
              <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                Available
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Avg. Response Time</span>
              <span className="text-sm font-medium text-gray-900">120ms</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Uptime</span>
              <span className="text-sm font-medium text-gray-900">99.9%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Active Sessions</span>
              <span className="text-sm font-medium text-gray-900">24</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard 