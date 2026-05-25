const inventoryService = require('./inventory.service');

class InventoryController {

    /* =========================================================
       1. INVENTORY SUMMARY
       GET /api/inventory

       Lấy tồn kho tổng hợp theo sản phẩm.
       Dùng cho dashboard hoặc trang tổng quan.
    ========================================================= */

    async getWarehouseDashboard(req, res) {
        try {
            // Giả sử đây là logic bạn lấy dữ liệu từ service của bạn
            const summary = await inventoryService.getDashboardSummary(); 
            const activeOrders = await inventoryService.getRecentShippingOrders();

            // ÉP CHẶT cấu trúc dữ liệu trả về cho View
            return res.render('pages/warehouse/dashboard', { 
                // Bắt buộc phải là key 'stats' viết thường
                stats: {
                    totalProducts: summary?.totalProducts || 0,
                    expiringSoonCount: summary?.expiringSoon || 0,
                    shippingOrdersCount: summary?.pendingOrders || 0,
                    pendingReceiptsCount: summary?.pendingReceipts || 0
                },
                // Bắt buộc phải là key 'orders' viết thường
                orders: activeOrders || [] 
            });

        } catch (error) {
            console.error("Lỗi tại getWarehouseDashboard Controller:", error);
            return res.status(500).send("Lỗi tải trang dashboard");
        }
    }

    async getAll(req, res) {
        try {
            const data = await inventoryService.getAllInventory();

            return res.json({
                success: true,
                data
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }


    /* =========================================================
       2. INVENTORY DETAILS
       GET /api/inventory/details

       Lấy tồn kho chi tiết theo từng lô hàng.
       Dùng cho trang quản lý nhập hàng/kho chi tiết.
    ========================================================= */

    async getDetails(req, res) {
        try {
            const data = await inventoryService.getDetails();

            return res.json({
                success: true,
                data
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }


    /* =========================================================
       3. INVENTORY BY ID
       GET /api/inventory/:id

       Lấy chi tiết một dòng tồn kho theo InventoryID.
    ========================================================= */

    async getById(req, res) {
        try {
            const data = await inventoryService.getInventoryById(
                req.params.id
            );

            return res.json({
                success: true,
                data
            });

        } catch (error) {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }
    }


    /* =========================================================
       4. CREATE INITIAL INVENTORY ---
       POST /api/inventory

       Khởi tạo dòng tồn kho ban đầu:
       - Sản phẩm
       - Mã lô
       - Số lượng ban đầu
       - Kệ
       - Hạn dùng

       Lưu ý:
       Đây không phải quy trình nhập hàng chính thức.
       Nhập hàng từ nhà cung cấp nên đi qua goods_receipts.
    ========================================================= */

    async create(req, res) {
        try {
            const data = await inventoryService.createInitialInventory(
                req.body,
                req.user.id
            );

            return res.status(201).json({
                success: true,
                message: 'Khởi tạo tồn kho thành công',
                data
            });

        } catch (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }


    /* =========================================================
       5. IMPORT GOODS ---
       POST /api/inventory/import

       Nhập kho trực tiếp, tăng tồn thực tế.
       Giữ lại để không ảnh hưởng logic cũ.
    ========================================================= */

    async importGoods(req, res) {
        try {
            const result = await inventoryService.processImport({
                productId: req.body.productId,
                quantity: req.body.quantity,
                batchNumber: req.body.batchNumber,
                expiryDate: req.body.expiryDate,
                userId: req.user.id,
                note: req.body.note
            });

            return res.json({
                success: true,
                data: result
            });

        } catch (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }


    /* =========================================================
       6. EXPORT GOODS ----
       POST /api/inventory/export

       Xuất kho trực tiếp.
       Giữ lại để không ảnh hưởng logic cũ.
    ========================================================= */

    async exportGoods(req, res) {
        try {
            const result = await inventoryService.processExport({
                ...req.body,
                userId: req.user.id
            });

            return res.json({
                success: true,
                message: 'Xác nhận xuất kho thành công',
                data: result
            });

        } catch (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }


    /* =========================================================
       7. SEARCH INVENTORY ----
       GET /api/inventory/search

       Tìm kiếm tồn kho theo:
       - Tên sản phẩm
       - SKU
       - BatchNumber
       - Hàng hết hạn
    ========================================================= */

    async search(req, res) {
        try {
            const filters = {
                productName: req.query.name,
                sku: req.query.sku,
                batchNumber: req.query.batch,
                warehouseId: req.query.warehouseId,
                isExpired: req.query.isExpired === 'true'
            };

            const data = await inventoryService.getWarehouseStock(filters);

            return res.json({
                success: true,
                data
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }


    /* =========================================================
       8. CREATE IMPORT REQUEST ----
       POST /api/inventory/request-import

       Nhân viên kho tạo phiếu yêu cầu nhập hàng.
       Giữ lại để không ảnh hưởng logic cũ.
    ========================================================= */

    async createImportRequest(req, res) {
        try {
            const result = await inventoryService.createImportRequest(
                req.body,
                req.user.id
            );

            return res.status(201).json({
                success: true,
                requestId: result
            });

        } catch (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }


    /* =========================================================
       9. CONFIRM EXPORT 
       POST /api/inventory/confirm-export/:orderId

       Thủ kho xác nhận xuất kho thực tế cho đơn hàng.
       Đã gộp 2 hàm confirmExport bị trùng thành 1 hàm duy nhất.
    ========================================================= */

    async confirmExport(req, res) {
        try {
            const { orderId } = req.params;

            if (!orderId) {
                return res.status(400).json({
                    success: false,
                    message: 'Thiếu orderId'
                });
            }

            const result = await inventoryService.confirmOrderExport(
                orderId,
                req.user.id
            );

            return res.status(200).json(result);

        } catch (error) {
            console.error('❌ Export Error:', error.message);

            return res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }


    /* =========================================================
       10. SUPPLIERS - LIST
       GET /api/inventory/suppliers

       Lấy danh sách nhà cung cấp.
    ========================================================= */

    async getSuppliers(req, res) {
        try {
            const data = await inventoryService.getSuppliers();

            return res.json({
                success: true,
                data
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }


    /* =========================================================
       11. SUPPLIERS - CREATE
       POST /api/inventory/suppliers

       Tạo nhà cung cấp mới.
    ========================================================= */

    async createSupplier(req, res) {
        try {
            const result = await inventoryService.createSupplier(
                req.body,
                req.user.id
            );

            return res.status(201).json({
                success: true,
                message: 'Tạo nhà cung cấp thành công',
                data: result
            });

        } catch (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }


    /* =========================================================
       12. SUPPLIERS - UPDATE
       PATCH /api/inventory/suppliers/:id

       Cập nhật thông tin nhà cung cấp.
       Dùng khi bạn làm màn sửa nhà cung cấp.
    ========================================================= */

    async updateSupplier(req, res) {
        try {
            const result = await inventoryService.updateSupplier(
                req.params.id,
                req.body,
                req.user.id
            );

            return res.json({
                success: true,
                message: 'Cập nhật nhà cung cấp thành công',
                data: result
            });

        } catch (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }


    /* =========================================================
       13. SUPPLIERS - UPDATE STATUS
       PATCH /api/inventory/suppliers/:id/status

       Đổi trạng thái ACTIVE / INACTIVE.
    ========================================================= */

    async updateSupplierStatus(req, res) {
        try {
            const result = await inventoryService.updateSupplierStatus(
                req.params.id,
                req.body.status,
                req.user.id
            );

            return res.json({
                success: true,
                message: 'Cập nhật trạng thái nhà cung cấp thành công',
                data: result
            });

        } catch (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }

    /* =========================================================
        19. Product - UPDATE STATUS
        Lấy chi tiết theo lô sản phẩm
    ========================================================= */
    async getLots(req, res) {
        try {
            const data = await inventoryService.getLotsByProduct(req.params.productId);

            return res.json({
                success: true,
                data
            });

        } catch (err) {
            return res.status(500).json({ 
                success: false, 
                message: err.message 
            });
        }
    }

    /* =========================================================
        20. Warehouse - GET DASHBOARD
        Lấy dữ liệu Dashboard Kho và render giao diện
    ========================================================= */
/* =========================================================
    20. Warehouse - GET DASHBOARD
========================================================= */
async getWarehouseDashboard(req, res) {
    try {
        let totalProducts = 0;
        
        if (typeof inventoryService.getTotalProductsCount === 'function') {
            totalProducts = await inventoryService.getTotalProductsCount();
            // Thêm dòng này để debug xem terminal in ra số mấy nhé:
            console.log("📊 Số lượng sản phẩm lấy được từ Service:", totalProducts); 
        }

        const stats = {
            totalProducts: totalProducts,
            expiringSoonCount: 0,        
            shippingOrdersCount: 0,      
            pendingReceiptsCount: 0      
        };

        return res.render('warehouse/dashboard', { stats, orders: [] });

    } catch (error) {
        console.error("❌ Lỗi cồng kềnh tại Controller Dashboard:", error);
        return res.status(500).send("Có lỗi xảy ra.");
    }
}
}

module.exports = new InventoryController();