// filename: frontend/src/pages/Admin/Orders.jsx — Orders management with status updates and comprehensive view
import React, { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { 
  EyeIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  ArrowPathIcon,
  PrinterIcon,
  EnvelopeIcon
} from '@heroicons/react/24/outline'
import { fetchOrders, updateOrderStatus } from '../../features/orders/ordersSlice'
import Modal from '../../components/Modal'

const Orders = () => {
  const dispatch = useDispatch()
  const { orders, loading, error } = useSelector(state => state.orders)
  
  const [showModal, setShowModal] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)

  const orderStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled']
  
  useEffect(() => {
    dispatch(fetchOrders())
  }, [dispatch])

  // Filter orders based on search, status, and date
  const filteredOrders = orders.filter(order => {
    const matchesSearch = order._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.shipping.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.shipping.email.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = !statusFilter || order.status === statusFilter
    
    let matchesDate = true
    if (dateFilter) {
      const orderDate = new Date(order.createdAt)
      const today = new Date()
      const filterDate = new Date(today)
      
      switch (dateFilter) {
        case 'today':
          filterDate.setHours(0, 0, 0, 0)
          matchesDate = orderDate >= filterDate
          break
        case 'week':
          filterDate.setDate(today.getDate() - 7)
          matchesDate = orderDate >= filterDate
          break
        case 'month':
          filterDate.setMonth(today.getMonth() - 1)
          matchesDate = orderDate >= filterDate
          break
        default:
          matchesDate = true
      }
    }
    
    return matchesSearch && matchesStatus && matchesDate
  })

  const handleViewOrder = (order) => {
    setSelectedOrder(order)
    setShowModal(true)
  }

  const handleStatusUpdate = async (orderId, newStatus) => {
    setIsUpdatingStatus(true)
    try {
      await dispatch(updateOrderStatus({ orderId, status: newStatus })).unwrap()
      
      // Update selected order if it's currently being viewed
      if (selectedOrder && selectedOrder._id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus })
      }
    } catch (error) {
      console.error('Failed to update order status:', error)
    } finally {
      setIsUpdatingStatus(false)
    }
  }

  const handlePrintOrder = () => {
    if (!selectedOrder) return
    
    // Create a printable version of the order
    const printWindow = window.open('', '_blank')
    printWindow.document.write(`
      <html>
        <head>
          <title>Order #${selectedOrder._id.slice(-8)}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            .header { text-align: center; margin-bottom: 20px; }
            .order-info { margin-bottom: 20px; }
            .customer-info { margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f5f5f5; }
            .total { font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Golden Crust Bakery</h1>
            <h2>Order Invoice</h2>
          </div>
          
          <div class="order-info">
            <h3>Order Details</h3>
            <p><strong>Order ID:</strong> #${selectedOrder._id.slice(-8)}</p>
            <p><strong>Date:</strong> ${formatDate(selectedOrder.createdAt)}</p>
            <p><strong>Status:</strong> ${selectedOrder.status}</p>
            <p><strong>Payment Method:</strong> ${selectedOrder.paymentMethod}</p>
          </div>
          
          <div class="customer-info">
            <h3>Customer Information</h3>
            <p><strong>Name:</strong> ${selectedOrder.shipping.name}</p>
            <p><strong>Email:</strong> ${selectedOrder.shipping.email}</p>
            <p><strong>Phone:</strong> ${selectedOrder.shipping.phone}</p>
            <p><strong>Address:</strong> ${selectedOrder.shipping.address}, ${selectedOrder.shipping.city}, ${selectedOrder.shipping.zipCode}</p>
          </div>
          
          <h3>Order Items</h3>
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${selectedOrder.items.map(item => `
                <tr>
                  <td>${item.name}</td>
                  <td>${formatCurrency(item.price)}</td>
                  <td>${item.quantity}</td>
                  <td>${formatCurrency(item.subtotal)}</td>
                </tr>
              `).join('')}
              <tr class="total">
                <td colspan="3">Total</td>
                <td>${formatCurrency(selectedOrder.total)}</td>
              </tr>
            </tbody>
          </table>
        </body>
      </html>
    `)
    printWindow.document.close()
    printWindow.print()
  }

  const handleEmailCustomer = () => {
    if (!selectedOrder) return
    
    // Create email content
    const subject = `Order Update - #${selectedOrder._id.slice(-8)}`
    const body = `Dear ${selectedOrder.shipping.name},

Thank you for your order from Golden Crust Bakery!

Order Details:
- Order ID: #${selectedOrder._id.slice(-8)}
- Status: ${selectedOrder.status}
- Total: ${formatCurrency(selectedOrder.total)}

We will keep you updated on your order status.

Best regards,
Golden Crust Bakery Team`

    // Open email client
    const emailLink = `mailto:${selectedOrder.shipping.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    window.open(emailLink)
  }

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
      year: 'numeric',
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

  const getPriorityColor = (status) => {
    if (status === 'Pending') return 'border-l-yellow-400'
    if (status === 'Processing') return 'border-l-blue-400'
    if (status === 'Shipped') return 'border-l-purple-400'
    if (status === 'Delivered') return 'border-l-green-400'
    if (status === 'Cancelled') return 'border-l-red-400'
    return 'border-l-gray-400'
  }

  if (loading && orders.length === 0) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Orders</h1>
          <p className="text-gray-600 mt-1">Manage customer orders and track deliveries</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => dispatch(fetchOrders())}
            className="btn btn-secondary flex items-center"
            disabled={loading}
          >
            <ArrowPathIcon className={`h-5 w-5 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search orders, customers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            />
          </div>
          
          {/* Status Filter */}
          <div className="relative">
            <FunnelIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              <option value="">All Statuses</option>
              {orderStatuses.map(status => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
          
          {/* Date Filter */}
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          >
            <option value="">All Time</option>
            <option value="today">Today</option>
            <option value="week">Last 7 Days</option>
            <option value="month">Last 30 Days</option>
          </select>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {orderStatuses.map(status => {
          const count = orders.filter(order => order.status === status).length
          return (
            <div key={status} className="bg-white rounded-lg shadow-sm p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{status}</p>
                  <p className="text-2xl font-bold text-gray-900">{count}</p>
                </div>
                <div className={`w-3 h-3 rounded-full ${getStatusColor(status).replace('bg-', 'bg-').replace(' text-yellow-800', '').replace(' text-blue-800', '').replace(' text-purple-800', '').replace(' text-green-800', '').replace(' text-red-800', '')}`}></div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      {/* Orders Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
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
                  Items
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
              {filteredOrders.length > 0 ? (
                filteredOrders.map((order) => (
                  <tr key={order._id} className={`hover:bg-gray-50 border-l-4 ${getPriorityColor(order.status)}`}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        #{order._id.slice(-8)}
                      </div>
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
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {formatCurrency(order.total)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                        disabled={isUpdatingStatus}
                        className={`text-xs font-semibold rounded-full px-2 py-1 border-none ${getStatusColor(order.status)} focus:ring-2 focus:ring-orange-500`}
                      >
                        {orderStatuses.map(status => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleViewOrder(order)}
                          className="text-blue-600 hover:text-blue-900 transition-colors"
                          title="View Details"
                        >
                          <EyeIcon className="h-5 w-5" />
                        </button>
                        <button
                          className="text-green-600 hover:text-green-900 transition-colors"
                          title="Print Invoice"
                        >
                          <PrinterIcon className="h-5 w-5" />
                        </button>
                        <button
                          className="text-purple-600 hover:text-purple-900 transition-colors"
                          title="Send Email"
                        >
                          <EnvelopeIcon className="h-5 w-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                    {searchTerm || statusFilter || dateFilter ? 'No orders match your search criteria.' : 'No orders found.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={`Order #${selectedOrder?._id.slice(-8)}`}
        size="xl"
      >
        {selectedOrder && (
          <div className="space-y-6">
            {/* Order Status and Actions */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getStatusColor(selectedOrder.status)}`}>
                  {selectedOrder.status}
                </span>
                <div className="text-sm text-gray-500">
                  Placed on {formatDate(selectedOrder.createdAt)}
                </div>
              </div>
              <div className="flex space-x-2">
                <button 
                  onClick={handlePrintOrder}
                  className="btn btn-secondary text-sm"
                >
                  <PrinterIcon className="h-4 w-4 mr-1" />
                  Print
                </button>
                <button 
                  onClick={handleEmailCustomer}
                  className="btn btn-primary text-sm"
                >
                  <EnvelopeIcon className="h-4 w-4 mr-1" />
                  Email Customer
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Customer Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Customer Information</h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="space-y-2">
                    <div>
                      <span className="text-sm font-medium text-gray-600">Name:</span>
                      <span className="ml-2 text-sm text-gray-900">{selectedOrder.shipping.name}</span>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-600">Email:</span>
                      <span className="ml-2 text-sm text-gray-900">{selectedOrder.shipping.email}</span>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-600">Phone:</span>
                      <span className="ml-2 text-sm text-gray-900">{selectedOrder.shipping.phone}</span>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-600">Address:</span>
                      <span className="ml-2 text-sm text-gray-900">{selectedOrder.shipping.address}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Summary */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Order Summary</h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium text-gray-600">Payment Method:</span>
                      <span className="text-sm text-gray-900">{selectedOrder.paymentMethod}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium text-gray-600">Items Count:</span>
                      <span className="text-sm text-gray-900">{selectedOrder.items.length}</span>
                    </div>
                    <div className="flex justify-between border-t pt-2">
                      <span className="text-sm font-semibold text-gray-900">Total:</span>
                      <span className="text-sm font-semibold text-gray-900">{formatCurrency(selectedOrder.total)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Items</h3>
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {selectedOrder.items.map((item, index) => (
                      <tr key={index}>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{item.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-500">{formatCurrency(item.price)}</td>
                        <td className="px-4 py-3 text-sm text-gray-500">{item.quantity}</td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{formatCurrency(item.subtotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Status Update */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Update Status</h3>
              <div className="flex space-x-3">
                {orderStatuses.map(status => (
                  <button
                    key={status}
                    onClick={() => handleStatusUpdate(selectedOrder._id, status)}
                    disabled={isUpdatingStatus || selectedOrder.status === status}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                      selectedOrder.status === status
                        ? `${getStatusColor(status)} cursor-not-allowed`
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <button
                onClick={() => setShowModal(false)}
                className="btn btn-secondary"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default Orders 