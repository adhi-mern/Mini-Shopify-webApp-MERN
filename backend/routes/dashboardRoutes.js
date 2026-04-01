const express = require('express');
const router = express.Router();
const { getAdminDashboard, getCustomerDashboard } = require('../controllers/dashboardController');
const { protect, authorize } = require('../middleware/auth');

router.get('/admin',    protect, authorize('admin'),    getAdminDashboard);
router.get('/customer', protect, authorize('customer'), getCustomerDashboard);

module.exports = router;
