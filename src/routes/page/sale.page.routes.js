const express = require('express');
const router = express.Router();
const { db } = require('../../config/database');

const saleController = require('../../modules/sale/sale.controller');
const ordersService = require('../../modules/orders/order.service');

const { verifyPageAuth } = require('../../core/middlewares/verifyPageAuth.middleware');
const { authorizeRoles } = require('../../core/middlewares/role.middleware');

/* ======================================================
   SALE GUARD
====================================================== */
const saleGuard = [
  verifyPageAuth,
  authorizeRoles('SALE')
];

/* ======================================================
   APPLY GLOBAL GUARD
====================================================== */
router.use(saleGuard);

/* ======================================================
   DASHBOARD PAGE
   GET /sale/dashboard
====================================================== */
router.get('/dashboard', saleController.dashboard);

/* ======================================================
   CUSTOMER MANAGER PAGE
   GET /sale/customer-manager
====================================================== */
router.get('/customer-manager', (req, res) => {
  res.render('sale/customer-manager', {
    title: 'Quản lý khách hàng',
    user: req.user,
    activeMenu: 'customer-manager'
  });
});

/* ======================================================
   ORDER MANAGER PAGE
   GET /sale/order-manager
====================================================== */
router.get('/order-manager', async (req, res) => {
  try {
    // 1. Lấy danh sách đơn hàng từ service
    const orders = await ordersService.findAll();
    console.log("ORDERS LENGTH:", orders.length);

    // 2. Bóc tách thông tin trực tiếp từ Token Payload (Đảm bảo an toàn không lo crash)
    let displayIdentifier = 'Nhân viên Sale';
    
    if (req.user) {
        if (req.user.email) {
            displayIdentifier = req.user.email; // Sử dụng Email làm thông tin định danh
        } else if (req.user.username) {
            displayIdentifier = req.user.username;
        } else {
            displayIdentifier = `${req.user.role_name}_${req.user.id}`; 
        }
    }

    let currentUser = {
        id: req.user ? req.user.id : '',
        role_name: req.user ? req.user.role_name : '',
        email: req.user ? (req.user.email || '') : '',
        full_name: displayIdentifier 
    };

    console.log("=== DỮ LIỆU USER CHUẨN ĐÃ SẴN SÀNG ===", currentUser);

    // 3. Render giao diện với đầy đủ đơn hàng và thông tin định danh sạch
    res.render('sale/order-manager', {
      title: 'Quản lý đơn hàng',
      user: req.user,          // Phục vụ sale-sidebar.ejs
      currentUser: currentUser, // Truyền sang giao diện hiển thị "Người Tạo"
      activeMenu: 'order-manager',
      orders: orders || []
    });

  } catch (err) {
    console.error("LỖI HỆ THỐNG TẠI ROUTE ORDER-MANAGER:", err);

    res.render('sale/order-manager', {
      title: 'Quản lý đơn hàng',
      user: req.user,          
      currentUser: { id: req.user.id, role_name: req.user.role_name, full_name: 'Nhân viên Sale' },
      activeMenu: 'order-manager',
      orders: [] 
    });
  }
});

router.get('/order/:id', async (req, res) => {
  try {
    const order = await ordersService.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.json(order);

  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

/* ======================================================
   PROFILE PAGE
   GET /sale/profile
====================================================== */
router.get('/profile', saleController.profilePage);

module.exports = router;