// filename: backend/controllers/reportController.js — Reports controller with sales analytics and Chart.js data
const Order = require('../models/Order');
const Product = require('../models/Product');

// Get sales summary
const getSalesSummary = async (req, res) => {
  try {
    const { period = 'monthly' } = req.query;

    // Calculate date range based on period
    const now = new Date();
    let startDate;
    
    switch (period) {
      case 'daily':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30);
        break;
      case 'weekly':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 84); // 12 weeks
        break;
      case 'monthly':
        startDate = new Date(now.getFullYear() - 1, now.getMonth(), 1); // 12 months
        break;
      case 'yearly':
        startDate = new Date(now.getFullYear() - 5, 0, 1); // 5 years
        break;
      default:
        startDate = new Date(now.getFullYear() - 1, now.getMonth(), 1);
    }

    // Aggregate sales data
    const pipeline = [
      {
        $match: {
          createdAt: { $gte: startDate },
          status: { $in: ['Processing', 'Shipped', 'Delivered'] }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            ...(period === 'daily' && { day: { $dayOfMonth: '$createdAt' } }),
            ...(period === 'weekly' && { week: { $week: '$createdAt' } })
          },
          totalRevenue: { $sum: '$total' },
          totalOrders: { $sum: 1 },
          averageOrderValue: { $avg: '$total' }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1, '_id.week': 1 }
      }
    ];

    const salesData = await Order.aggregate(pipeline);

    // Format data for Chart.js
    const chartData = {
      labels: [],
      datasets: [
        {
          label: 'Revenue',
          data: [],
          backgroundColor: 'rgba(59, 130, 246, 0.5)',
          borderColor: 'rgb(59, 130, 246)',
          borderWidth: 2
        },
        {
          label: 'Orders',
          data: [],
          backgroundColor: 'rgba(16, 185, 129, 0.5)',
          borderColor: 'rgb(16, 185, 129)',
          borderWidth: 2,
          yAxisID: 'y1'
        }
      ]
    };

    salesData.forEach(item => {
      let label;
      if (period === 'daily') {
        label = `${item._id.year}-${String(item._id.month).padStart(2, '0')}-${String(item._id.day).padStart(2, '0')}`;
      } else if (period === 'weekly') {
        label = `${item._id.year} W${item._id.week}`;
      } else if (period === 'monthly') {
        label = `${item._id.year}-${String(item._id.month).padStart(2, '0')}`;
      } else {
        label = `${item._id.year}`;
      }
      
      chartData.labels.push(label);
      chartData.datasets[0].data.push(Math.round(item.totalRevenue * 100) / 100);
      chartData.datasets[1].data.push(item.totalOrders);
    });

    res.json({
      success: true,
      period,
      chartData,
      summary: {
        totalPeriods: salesData.length,
        totalRevenue: salesData.reduce((sum, item) => sum + item.totalRevenue, 0),
        totalOrders: salesData.reduce((sum, item) => sum + item.totalOrders, 0)
      }
    });
  } catch (error) {
    console.error('Get sales summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching sales summary'
    });
  }
};

// Get top selling products
const getTopProducts = async (req, res) => {
  try {
    const { limit = 10, period = 'all' } = req.query;

    // Calculate date range
    let matchCondition = { status: { $in: ['Processing', 'Shipped', 'Delivered'] } };
    
    if (period !== 'all') {
      const now = new Date();
      let startDate;
      
      switch (period) {
        case 'week':
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case 'month':
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          break;
        case 'year':
          startDate = new Date(now.getFullYear(), 0, 1);
          break;
      }
      
      if (startDate) {
        matchCondition.createdAt = { $gte: startDate };
      }
    }

    const pipeline = [
      { $match: matchCondition },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product',
          totalQuantity: { $sum: '$items.quantity' },
          totalRevenue: { $sum: '$items.subtotal' },
          orderCount: { $sum: 1 },
          productName: { $first: '$items.name' },
          averagePrice: { $avg: '$items.price' }
        }
      },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product'
        }
      },
      {
        $addFields: {
          product: { $arrayElemAt: ['$product', 0] }
        }
      },
      {
        $sort: { totalQuantity: -1 }
      },
      {
        $limit: parseInt(limit)
      },
      {
        $project: {
          productId: '$_id',
          name: '$productName',
          totalQuantity: 1,
          totalRevenue: { $round: ['$totalRevenue', 2] },
          orderCount: 1,
          averagePrice: { $round: ['$averagePrice', 2] },
          images: '$product.images'
        }
      }
    ];

    const topProducts = await Order.aggregate(pipeline);

    res.json({
      success: true,
      period,
      topProducts,
      count: topProducts.length
    });
  } catch (error) {
    console.error('Get top products error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching top products'
    });
  }
};

// Get dashboard overview stats
const getDashboardStats = async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    // Aggregate stats
    const [
      totalStats,
      monthlyStats,
      yearlyStats,
      recentOrders,
      lowStockProducts
    ] = await Promise.all([
      // Total stats (all time)
      Order.aggregate([
        {
          $match: { status: { $in: ['Processing', 'Shipped', 'Delivered'] } }
        },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$total' },
            totalOrders: { $sum: 1 },
            averageOrderValue: { $avg: '$total' }
          }
        }
      ]),

      // Monthly stats
      Order.aggregate([
        {
          $match: { 
            createdAt: { $gte: startOfMonth },
            status: { $in: ['Processing', 'Shipped', 'Delivered'] }
          }
        },
        {
          $group: {
            _id: null,
            monthlyRevenue: { $sum: '$total' },
            monthlyOrders: { $sum: 1 }
          }
        }
      ]),

      // Yearly stats
      Order.aggregate([
        {
          $match: { 
            createdAt: { $gte: startOfYear },
            status: { $in: ['Processing', 'Shipped', 'Delivered'] }
          }
        },
        {
          $group: {
            _id: null,
            yearlyRevenue: { $sum: '$total' },
            yearlyOrders: { $sum: 1 }
          }
        }
      ]),

      // Recent orders
      Order.find()
        .populate('user', 'name email')
        .sort('-createdAt')
        .limit(5)
        .select('_id total status createdAt user'),

      // Low stock products
      Product.find({ stock: { $lte: 10 } })
        .populate('category', 'name')
        .sort('stock')
        .limit(10)
        .select('name stock category images')
    ]);

    const stats = {
      total: totalStats[0] || { totalRevenue: 0, totalOrders: 0, averageOrderValue: 0 },
      monthly: monthlyStats[0] || { monthlyRevenue: 0, monthlyOrders: 0 },
      yearly: yearlyStats[0] || { yearlyRevenue: 0, yearlyOrders: 0 },
      recentOrders,
      lowStockProducts,
      totalProducts: await Product.countDocuments(),
      totalCustomers: await require('../models/User').countDocuments({ role: 'customer' })
    };

    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard stats'
    });
  }
};

module.exports = {
  getSalesSummary,
  getTopProducts,
  getDashboardStats
}; 