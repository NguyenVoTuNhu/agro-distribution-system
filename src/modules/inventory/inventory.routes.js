const express = require('express');
const router = express.Router();
const inventoryController = require('./inventory.controller');

// LẤY ĐÚNG TÊN HÀM TỪ FILE MIDDLEWARE
const { verifyAccessToken } = require('../../core/middlewares/auth.middleware');
const { authorizeRoles } = require('../../core/middlewares/role.middleware');

/* =========================================================
   NHÓM 0: GIAO DIỆN / DASHBOARD
   Phải đặt trước các route có tham số động /:id
========================================================= */

// Xem trang Dashboard Quản lý kho (Tính toán và render stats)
router.get(
    '/dashboard',
    verifyAccessToken,
    authorizeRoles(['ADMIN', 'MANAGER', 'WAREHOUSE_EMPLOYEE']),
    inventoryController.getWarehouseDashboard
);


/* =========================================================
   NHÓM 1: NHÀ CUNG CẤP
   Route cụ thể phải đặt trước /:id
========================================================= */

// Xem danh sách nhà cung cấp
router.get(
    '/suppliers',
    verifyAccessToken,
    authorizeRoles(['ADMIN', 'MANAGER', 'WAREHOUSE_EMPLOYEE']),
    inventoryController.getSuppliers
);

// Tạo nhà cung cấp
router.post(
    '/suppliers',
    verifyAccessToken,
    authorizeRoles(['ADMIN', 'MANAGER', 'WAREHOUSE_EMPLOYEE']),
    inventoryController.createSupplier
);

// Cập nhật thông tin nhà cung cấp
router.patch(
    '/suppliers/:id',
    verifyAccessToken,
    authorizeRoles(['ADMIN', 'MANAGER', 'WAREHOUSE_EMPLOYEE']),
    inventoryController.updateSupplier
);

// Cập nhật trạng thái nhà cung cấp ACTIVE / INACTIVE
router.patch(
    '/suppliers/:id/status',
    verifyAccessToken,
    authorizeRoles(['ADMIN', 'MANAGER', 'WAREHOUSE_EMPLOYEE']),
    inventoryController.updateSupplierStatus
);


/* =========================================================
   NHÓM 2: TRA CỨU / NGHIỆP VỤ ĐẶC BIỆT
   Các route này cũng phải đặt trước /:id
========================================================= */

// Lấy tồn kho chi tiết theo từng lô hàng
router.get(
    '/details',
    verifyAccessToken,
    authorizeRoles(['ADMIN', 'MANAGER', 'WAREHOUSE_EMPLOYEE', 'SALE', 'PRODUCT_MANAGER']),
    inventoryController.getDetails
);

// Tra cứu hàng hóa
router.get(
    '/search',
    verifyAccessToken,
    authorizeRoles(['WAREHOUSE_EMPLOYEE', 'MANAGER']),
    inventoryController.search
);

// Tạo phiếu yêu cầu nhập hàng
router.post(
    '/request-import',
    verifyAccessToken,
    authorizeRoles(['WAREHOUSE_EMPLOYEE']),
    inventoryController.createImportRequest
);

// Xác nhận xuất kho thực tế
router.post(
    '/confirm-export/:orderId',
    verifyAccessToken,
    authorizeRoles(['WAREHOUSE_EMPLOYEE']),
    inventoryController.confirmExport
);


/* =========================================================
   NHÓM 3: NGHIỆP VỤ KHO
========================================================= */

// Nhập hàng trực tiếp
router.post(
    '/import',
    verifyAccessToken,
    authorizeRoles(['WAREHOUSE_EMPLOYEE']),
    inventoryController.importGoods
);

// Xuất hàng
router.post(
    '/export',
    verifyAccessToken,
    authorizeRoles(['WAREHOUSE_EMPLOYEE']),
    inventoryController.exportGoods
);


/* =========================================================
   NHÓM 4: QUẢN LÝ TỒN KHO CƠ BẢN
========================================================= */

// Xem danh sách tồn kho tổng hợp
router.get(
    '/',
    verifyAccessToken,
    authorizeRoles(['ADMIN', 'MANAGER', 'WAREHOUSE_EMPLOYEE', 'SALE', 'PRODUCT_MANAGER']),
    inventoryController.getAll
);

// Khởi tạo dòng tồn kho
router.post(
    '/',
    verifyAccessToken,
    authorizeRoles(['WAREHOUSE_EMPLOYEE']),
    inventoryController.create
);

router.get('/lots/:productId',
    verifyAccessToken,
    authorizeRoles(['WAREHOUSE_EMPLOYEE', 'MANAGER', 'SALE']),
    inventoryController.getLots
);


/* =========================================================
   NHÓM 5: ROUTE ĐỘNG
   Luôn để cuối cùng
========================================================= */

// Xem chi tiết 1 dòng tồn kho theo InventoryID
router.get(
    '/:id',
    verifyAccessToken,
    authorizeRoles(['ADMIN', 'MANAGER', 'WAREHOUSE_EMPLOYEE', 'SALE']),
    inventoryController.getById
);



module.exports = router;