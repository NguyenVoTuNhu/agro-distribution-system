const express = require('express');
const router = express.Router();

const { verifyPageAuth } = require('../../core/middlewares/verifyPageAuth.middleware');
const { authorizeRoles } = require('../../core/middlewares/role.middleware');

/* =========================================================
   WAREHOUSE GUARD
========================================================= */
const warehouseGuard = [
  verifyPageAuth,
  authorizeRoles('WAREHOUSE_EMPLOYEE')
];

/* =========================================================
   APPLY GLOBAL GUARD
========================================================= */
router.use(warehouseGuard);

/* =========================================================
   WAREHOUSE DASHBOARD
   GET /warehouse/dashboard
========================================================= */
/* =========================================================
   WAREHOUSE DASHBOARD
   GET /warehouse/dashboard
========================================================= */
/* =========================================================
   WAREHOUSE DASHBOARD
   GET /warehouse/dashboard
========================================================= */
router.get('/dashboard', async (req, res) => {
  try {
    const db = require('../../config/database').pool;

    // 1. Tổng số mặt hàng khác nhau đang quản lý trong kho
    const [totalProductsResult] = await db.query(`
      SELECT COUNT(DISTINCT ProductID) as count FROM inventory
    `);

    // 2. Hàng sắp hết hạn: Lấy từ trường ExpiryDate trong bảng inventory (Tính trong vòng 30 ngày tới)
    const [expiringSoonResult] = await db.query(`
      SELECT COUNT(*) as count 
      FROM inventory 
      WHERE ExpiryDate IS NOT NULL 
        AND ExpiryDate <= DATE_ADD(NOW(), INTERVAL 30 DAY)
        AND Quantity > 0
    `);

    // 3. Đơn chờ vận chuyển: Đếm các đơn xuất kho đang chờ xử lý (status = 'PENDING')
    const [shippingOrdersResult] = await db.query(`
      SELECT COUNT(*) as count FROM orders WHERE status = 'PENDING'
    `);
    
    // 4. Phiếu nhập đang xử lý: Đếm số lô hàng mới được cập nhật/tạo gần đây có số lượng bằng 0 hoặc đang chờ kiểm kho
    // Bạn có thể đổi trạng thái 'PROCESSING' hoặc điều kiện phù hợp với bảng phiếu nhập của bạn nếu có bảng riêng
    const [pendingReceiptsResult] = await db.query(`
      SELECT COUNT(*) as count FROM goods_receipt WHERE status = 'COMPLETED'
    `).catch(() => [[{ count: 0 }]]);

    // 5. Lấy danh sách 10 đơn hàng chờ xuất kho để hiển thị ở bảng bên dưới
    const [orders] = await db.query(`
      SELECT 
        o.order_id,
        c.company_name,
        o.created_at
      FROM orders o
      JOIN customers c 
        ON o.customer_id = c.customer_id
      WHERE o.status = 'PENDING'
      ORDER BY o.created_at DESC
      LIMIT 10
    `);

    // 6. Khớp nối toàn bộ dữ liệu vào biến 'stats' để truyền sang View EJS
    res.render('warehouse/dashboard', {
      title: 'Bảng điều khiển kho',
      user: req.user,
      activeMenu: 'dashboard',
      stats: {
        totalProducts: totalProductsResult[0]?.count || 0,
        expiringSoonCount: expiringSoonResult[0]?.count || 0,
        shippingOrdersCount: shippingOrdersResult[0]?.count || 0,
        pendingReceiptsCount: pendingReceiptsResult[0]?.count || 0
      },
      orders
    });

  } catch (err) {
    console.error("Lỗi xảy ra tại warehouse/dashboard router:", err);

    // Khối dự phòng an toàn khi lỗi SQL để trang không bị sập trắng
    res.render('warehouse/dashboard', {
      title: 'Bảng điều khiển kho',
      user: req.user,
      activeMenu: 'dashboard',
      stats: {
        totalProducts: 0,
        expiringSoonCount: 0,
        shippingOrdersCount: 0,
        pendingReceiptsCount: 0
      },
      orders: [] 
    });
  }
});


router.get('/orders/:id', async (req, res) => {
  try {
    const db = require('../../config/database').pool;
    const orderId = req.params.id;

    const [orders] = await db.query(`
      SELECT 
        o.*,
        c.company_name
      FROM orders o
      JOIN customers c 
        ON o.customer_id = c.customer_id
      WHERE o.order_id = ?
    `, [orderId]);

    const order = orders[0];

    // lấy sản phẩm trong đơn
    const [items] = await db.query(`
      SELECT 
        oi.*,
        p.product_name
      FROM orders oi
      JOIN products p 
        ON oi.product_id = p.product_id
      WHERE oi.order_id = ?
    `, [orderId]);

    res.render('warehouse/order-detail', {
      title: 'Chi tiết đơn hàng',
      user: req.user,
      order,
      items
    });

  } catch (err) {
    console.error(err);
    res.send("Lỗi load chi tiết đơn");
  }
});

/* =========================================================
   IMPORT MANAGEMENT
   GET /warehouse/import-management

   Trang quản lý:
   - Tồn kho chi tiết
   - Nhà cung cấp
   - Tạo nhà cung cấp
   - Tạo phiếu nhập kho
   - Nhập sản phẩm theo lô
========================================================= */
router.get('/import-management', (req, res) => {
  res.render('warehouse/import-management', {
    title: 'Quản lý nhập hàng',
    user: req.user,
    activeMenu: 'import-management'
  });
});

/* =========================================================
   INVENTORY
   GET /warehouse/inventory
========================================================= */
router.get('/inventory', (req, res) => {
  res.render('warehouse/inventory', {
    title: 'Quản lý tồn kho',
    user: req.user,
    activeMenu: 'inventory'
  });
});

/* =========================================================
   SUPPLIERS
   GET /warehouse/suppliers
========================================================= */
router.get('/suppliers', (req, res) => {
  res.render('warehouse/suppliers', {
    title: 'Quản lý nhà cung cấp',
    user: req.user,
    activeMenu: 'suppliers'
  });
});

/* =========================================================
   PROFILE
   GET /warehouse/profile
========================================================= */
router.get('/profile', (req, res) => {
  res.render('warehouse/profile', {
    title: 'Thông tin cá nhân',
    user: req.user,
    activeMenu: 'profile'
  });
});

module.exports = router;