const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');

// Import models
const User = require('../models/User');
const Service = require('../models/Service');
const Product = require('../models/Product');
const Appointment = require('../models/Appointment');
const Order = require('../models/Order');
const Contact = require('../models/Contact');

// @route   GET /api/dashboard/stats
// @desc    Get dashboard statistics
// @access  Private (Admin only)
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ 
        error: 'Access denied',
        message: 'Admin access required' 
      });
    }

    // Get statistics from all models
    const [
      appointmentStats,
      orderStats,
      contactStats,
      totalUsers,
      totalServices,
      totalProducts,
      recentAppointments,
      recentOrders,
      recentContacts
    ] = await Promise.all([
      Appointment.getDashboardStats(),
      Order.getDashboardStats(),
      Contact.getDashboardStats(),
      User.countDocuments({ role: 'user' }),
      Service.countDocuments({ isActive: true }),
      Product.countDocuments({ isActive: true }),
      Appointment.getUpcoming(5),
      Order.getRecentOrders(5),
      Contact.getUnread().limit(5)
    ]);

    // Calculate total revenue from completed appointments
    const appointmentRevenue = await Appointment.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);

    const stats = {
      overview: {
        totalUsers,
        totalServices,
        totalProducts,
        totalRevenue: (orderStats.totalRevenue || 0) + (appointmentRevenue.length > 0 ? appointmentRevenue[0].total : 0)
      },
      appointments: {
        today: appointmentStats.today,
        pending: appointmentStats.pending,
        upcoming: appointmentStats.upcoming,
        completed: appointmentStats.completed
      },
      orders: {
        today: orderStats.today,
        pending: orderStats.pending,
        processing: orderStats.processing,
        revenue: orderStats.totalRevenue || 0
      },
      contacts: {
        today: contactStats.today,
        new: contactStats.new,
        inProgress: contactStats.inProgress,
        unread: contactStats.unread
      },
      recent: {
        appointments: recentAppointments,
        orders: recentOrders,
        contacts: recentContacts
      }
    };

    res.json(stats);
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch dashboard statistics',
      message: error.message 
    });
  }
});

// @route   GET /api/dashboard/revenue
// @desc    Get revenue analytics
// @access  Private (Admin only)
router.get('/revenue', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ 
        error: 'Access denied',
        message: 'Admin access required' 
      });
    }

    const { period = 'week' } = req.query;
    
    let startDate, endDate;
    const now = new Date();
    
    switch (period) {
      case 'day':
        startDate = new Date(now.setHours(0, 0, 0, 0));
        endDate = new Date(now.setHours(23, 59, 59, 999));
        break;
      case 'week':
        startDate = new Date(now.setDate(now.getDate() - 7));
        endDate = new Date();
        break;
      case 'month':
        startDate = new Date(now.setMonth(now.getMonth() - 1));
        endDate = new Date();
        break;
      case 'year':
        startDate = new Date(now.setFullYear(now.getFullYear() - 1));
        endDate = new Date();
        break;
      default:
        startDate = new Date(now.setDate(now.getDate() - 7));
        endDate = new Date();
    }

    // Get revenue from orders
    const orderRevenue = await Order.aggregate([
      {
        $match: {
          paymentStatus: 'paid',
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Get revenue from completed appointments
    const appointmentRevenue = await Appointment.aggregate([
      {
        $match: {
          status: 'completed',
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$totalAmount' },
          appointments: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      period,
      startDate,
      endDate,
      orderRevenue,
      appointmentRevenue
    });
  } catch (error) {
    console.error('Revenue analytics error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch revenue analytics',
      message: error.message 
    });
  }
});

// @route   GET /api/dashboard/popular-services
// @desc    Get popular services
// @access  Private (Admin only)
router.get('/popular-services', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ 
        error: 'Access denied',
        message: 'Admin access required' 
      });
    }

    const popularServices = await Service.getPopularServices(10);
    
    res.json(popularServices);
  } catch (error) {
    console.error('Popular services error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch popular services',
      message: error.message 
    });
  }
});

// @route   GET /api/dashboard/recent-activity
// @desc    Get recent activity across all modules
// @access  Private (Admin only)
router.get('/recent-activity', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ 
        error: 'Access denied',
        message: 'Admin access required' 
      });
    }

    const limit = parseInt(req.query.limit) || 20;

    // Get recent activities
    const [recentAppointments, recentOrders, recentContacts, recentUsers] = await Promise.all([
      Appointment.find()
        .populate('service', 'name')
        .sort({ createdAt: -1 })
        .limit(limit)
        .select('name email service status createdAt')
        .lean(),
      Order.find()
        .populate('user', 'name')
        .sort({ createdAt: -1 })
        .limit(limit)
        .select('orderNumber customer total status createdAt')
        .lean(),
      Contact.find({ isSpam: false })
        .sort({ createdAt: -1 })
        .limit(limit)
        .select('name email subject status createdAt')
        .lean(),
      User.find({ role: 'user' })
        .sort({ createdAt: -1 })
        .limit(limit)
        .select('name email createdAt')
        .lean()
    ]);

    // Format activities with type
    const activities = [
      ...recentAppointments.map(item => ({
        ...item,
        type: 'appointment',
        title: `New appointment: ${item.name} for ${item.service?.name || 'Unknown service'}`
      })),
      ...recentOrders.map(item => ({
        ...item,
        type: 'order',
        title: `New order: ${item.orderNumber} by ${item.customer?.name || item.user?.name || 'Guest'}`
      })),
      ...recentContacts.map(item => ({
        ...item,
        type: 'contact',
        title: `New message: ${item.subject} from ${item.name}`
      })),
      ...recentUsers.map(item => ({
        ...item,
        type: 'user',
        title: `New user registered: ${item.name}`
      }))
    ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
     .slice(0, limit);

    res.json(activities);
  } catch (error) {
    console.error('Recent activity error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch recent activity',
      message: error.message 
    });
  }
});

module.exports = router;
