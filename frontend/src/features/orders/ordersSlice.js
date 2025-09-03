// filename: frontend/src/features/orders/ordersSlice.js — Orders Redux slice with admin functionality
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../api/api'

// Async thunks
export const fetchOrders = createAsyncThunk(
  'orders/fetchOrders',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/orders')
      return response.data.orders
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch orders')
    }
  }
)

export const fetchOrderById = createAsyncThunk(
  'orders/fetchOrderById',
  async (orderId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/orders/${orderId}`)
      return response.data.order
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch order')
    }
  }
)

export const createOrder = createAsyncThunk(
  'orders/createOrder',
  async (orderData, { rejectWithValue }) => {
    try {
      const response = await api.post('/orders', orderData)
      return response.data.order
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create order')
    }
  }
)

export const updateOrderStatus = createAsyncThunk(
  'orders/updateOrderStatus',
  async ({ orderId, status }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/orders/${orderId}/status`, { status })
      return response.data.order
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update order status')
    }
  }
)

export const fetchUserOrders = createAsyncThunk(
  'orders/fetchUserOrders',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/orders')
      return response.data.orders
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch user orders')
    }
  }
)

// Initial state
const initialState = {
  orders: [],
  userOrders: [],
  currentOrder: null,
  loading: false,
  error: null,
  pagination: {
    page: 1,
    totalPages: 1,
    totalOrders: 0
  }
}

// Orders slice
const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    clearCurrentOrder: (state) => {
      state.currentOrder = null
    },
    setOrderStatus: (state, action) => {
      const { orderId, status } = action.payload
      const order = state.orders.find(order => order._id === orderId)
      if (order) {
        order.status = status
      }
      
      const userOrder = state.userOrders.find(order => order._id === orderId)
      if (userOrder) {
        userOrder.status = status
      }

      if (state.currentOrder && state.currentOrder._id === orderId) {
        state.currentOrder.status = status
      }
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch all orders (admin)
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false
        state.orders = action.payload
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })

      // Fetch order by ID
      .addCase(fetchOrderById.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.loading = false
        state.currentOrder = action.payload
      })
      .addCase(fetchOrderById.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })

      // Create order
      .addCase(createOrder.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.loading = false
        state.userOrders.unshift(action.payload)
        state.currentOrder = action.payload
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })

      // Update order status
      .addCase(updateOrderStatus.pending, (state) => {
        state.error = null
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const updatedOrder = action.payload
        
        // Update in orders array
        const orderIndex = state.orders.findIndex(order => order._id === updatedOrder._id)
        if (orderIndex !== -1) {
          state.orders[orderIndex] = updatedOrder
        }

        // Update in userOrders array
        const userOrderIndex = state.userOrders.findIndex(order => order._id === updatedOrder._id)
        if (userOrderIndex !== -1) {
          state.userOrders[userOrderIndex] = updatedOrder
        }

        // Update current order if it's the same
        if (state.currentOrder && state.currentOrder._id === updatedOrder._id) {
          state.currentOrder = updatedOrder
        }
      })
      .addCase(updateOrderStatus.rejected, (state, action) => {
        state.error = action.payload
      })

      // Fetch user orders
      .addCase(fetchUserOrders.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchUserOrders.fulfilled, (state, action) => {
        state.loading = false
        state.userOrders = action.payload
      })
      .addCase(fetchUserOrders.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  }
})

// Export actions
export const { clearError, clearCurrentOrder, setOrderStatus } = ordersSlice.actions

// Selectors
export const selectAllOrders = (state) => state.orders.orders
export const selectUserOrders = (state) => state.orders.userOrders
export const selectCurrentOrder = (state) => state.orders.currentOrder
export const selectOrdersLoading = (state) => state.orders.loading
export const selectOrdersError = (state) => state.orders.error

export default ordersSlice.reducer 