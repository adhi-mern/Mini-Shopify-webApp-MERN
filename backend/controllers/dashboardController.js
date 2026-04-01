const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

// @desc   Admin dashboard stats
// @route  GET /api/dashboard/admin
// @access Admin
exports.getAdminDashboard = async (req, res) => {
  try {
    // Total sales (delivered orders)
    const salesAgg = await Order.aggregate([
      { $match: { status: 'delivered' } },
      { $group: { _id: null, totalSales: { $sum: '$totalPrice' } } }
    ]);
    const totalSales = salesAgg[0]?.totalSales || 0;

    // Orders by status
    const ordersByStatus = await Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const totalOrders = await Order.countDocuments();
    const totalProducts = await Product.countDocuments({ isActive: true });
    const totalCustomers = await User.countDocuments({ role: 'customer' });

    // Low stock products (stock <= 5)
    const lowStockProducts = await Product.find({ stock: { $lte: 5 }, isActive: true })
      .select('name stock category')
      .sort({ stock: 1 })
      .limit(10);

    // Sales over last 7 days
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const dailySales = await Order.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo }, status: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          sales: { $sum: '$totalPrice' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Top selling products
    const topProducts = await Order.aggregate([
      { $unwind: '$items' },
      { $group: { _id: '$items.product', name: { $first: '$items.name' }, totalSold: { $sum: '$items.quantity' }, revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } } } },
      { $sort: { totalSold: -1 } },
      { $limit: 5 }
    ]);

    res.json({
      success: true,
      stats: {
        totalSales,
        totalOrders,
        totalProducts,
        totalCustomers,
        ordersByStatus,
        lowStockProducts,
        dailySales,
        topProducts
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Customer dashboard
// @route  GET /api/dashboard/customer
// @access Customer
exports.getCustomerDashboard = async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments({ customer: req.user._id });
    const totalSpent = await Order.aggregate([
      { $match: { customer: req.user._id, status: 'delivered' } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);
    const recentOrders = await Order.find({ customer: req.user._id })
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      stats: {
        totalOrders,
        totalSpent: totalSpent[0]?.total || 0,
        recentOrders
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
