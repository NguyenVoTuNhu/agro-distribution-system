const inventoryRepository = require('./inventory.repository');
const orderRepository = require('../orders/order.repository');
const productRepository = require('../products/product.repository');
const { pool: db } = require('../../config/database');

class InventoryService {

    /* =========================================================
       1. INVENTORY SUMMARY
       Lấy tất cả tồn kho dạng tổng hợp theo sản phẩm

       Dùng cho:
       - GET /api/inventory
       - Dashboard tổng quan tồn kho
    ========================================================= */

    async getAllInventory() {
        return await inventoryRepository.findAll();
    }


    /* =========================================================
       2. INVENTORY DETAILS
       Lấy tồn kho chi tiết theo từng lô hàng

       Dùng cho:
       - GET /api/inventory/details
       - Trang warehouse import-management
       - Frontend cần BatchNumber, LocationRack, ExpiryDate, SKU...
    ========================================================= */

    async getDetails() {
        return await inventoryRepository.findDetails();
    }


    /* =========================================================
       3. INVENTORY BY ID
       Lấy chi tiết 1 dòng tồn kho theo InventoryID

       Dùng cho:
       - GET /api/inventory/:id

       Giữ nguyên tên hàm cũ.
       Có thể dùng repository.findById nếu bạn đã thêm trong repository.
    ========================================================= */

    async getInventoryById(id) {
        const inventoryId = id;

        if (!inventoryId) {
            throw new Error('ID tồn kho không hợp lệ');
        }

        const item = await inventoryRepository.findById(inventoryId);

        if (!item) {
            throw new Error('Không tìm thấy dòng tồn kho này');
        }
        return item;
    }


    /* =========================================================
       4. WAREHOUSE STOCK SEARCH
       Lấy tồn kho có lọc theo tên sản phẩm / hết hạn

       Dùng cho:
       - inventoryController.search
       - GET /api/inventory/search
    ========================================================= */

    // async getWarehouseStock(filters = {}) {
    //     let query = `
    //         SELECT
    //             i.*,
    //             p.ProductName,
    //             p.SKU,
    //             c.CategoryName,
    //             pu.Name AS UnitName,
    //             (i.Quantity - i.AllocatedQuantity) AS AvailableQuantity
    //         FROM inventory i
    //         JOIN products p
    //             ON i.ProductID = p.ProductID
    //         LEFT JOIN category c
    //             ON p.CategoryID = c.CategoryID
    //         LEFT JOIN product_unit pu
    //             ON p.UnitID = pu.PUnitID
    //         WHERE 1 = 1
    //     `;

    //     const params = [];

    //     if (filters.productName) {
    //         query += ` AND p.ProductName LIKE ?`;
    //         params.push(`%${filters.productName}%`);
    //     }

    //     if (filters.sku) {
    //         query += ` AND p.SKU LIKE ?`;
    //         params.push(`%${filters.sku}%`);
    //     }

    //     if (filters.batchNumber) {
    //         query += ` AND i.BatchNumber LIKE ?`;
    //         params.push(`%${filters.batchNumber}%`);
    //     }

    //     if (filters.isExpired) {
    //         query += ` AND i.ExpiryDate < CURDATE()`;
    //     }

    //     query += `
    //         ORDER BY
    //             p.ProductName ASC,
    //             i.ExpiryDate ASC,
    //             i.InventoryID ASC
    //     `;

    //     const [rows] = await db.query(query, params);
    //     return rows;
    // }

    async getWarehouseStock(filters) {
        return await inventoryRepository.getWarehouseStock(filters);
    }


    /* =========================================================
       5. CREATE INITIAL INVENTORY
       Khởi tạo dòng tồn kho ban đầu

       Dùng cho:
       - POST /api/inventory
       - Hàm controller create()
       - Fix lỗi:
         inventoryService.createInitialInventory is not a function

       Lưu ý:
       - Đây không phải nghiệp vụ nhập hàng chính thức.
       - Nhập hàng từ nhà cung cấp sau này nên đi qua goods_receipts.
       - Hàm này chỉ dùng để tạo tồn ban đầu / tạo lô ban đầu.
    ========================================================= */

    // async createInitialInventory(payload, userId = null) {
    //     const {
    //         ProductID,
    //         product_id,

    //         Quantity,
    //         quantity,

    //         AllocatedQuantity,
    //         allocated_quantity,

    //         MinStockLevel,
    //         min_stock_level,

    //         LocationRack,
    //         location_rack,

    //         ExpiryDate,
    //         expiry_date,

    //         BatchNumber,
    //         batch_number
    //     } = payload;

    //     const finalProductId = ProductID || product_id;
    //     const finalQuantity = Quantity ?? quantity ?? 0;
    //     const finalAllocatedQuantity = AllocatedQuantity ?? allocated_quantity ?? 0;
    //     const finalMinStockLevel = MinStockLevel ?? min_stock_level ?? 10;

    //     const finalLocationRack =
    //         LocationRack?.trim?.() ||
    //         location_rack?.trim?.() ||
    //         null;

    //     const finalExpiryDate =
    //         ExpiryDate ||
    //         expiry_date ||
    //         null;

    //     const finalBatchNumber =
    //         BatchNumber?.trim?.() ||
    //         batch_number?.trim?.() ||
    //         'LO-TAM-THOI';

    //     if (!finalProductId) {
    //         throw new Error('Vui lòng chọn sản phẩm');
    //     }

    //     if (finalQuantity < 0) {
    //         throw new Error('Số lượng tồn kho không hợp lệ');
    //     }

    //     if (finalAllocatedQuantity < 0) {
    //         throw new Error('Số lượng treo không hợp lệ');
    //     }

    //     if (finalAllocatedQuantity > finalQuantity) {
    //         throw new Error('Số lượng treo không được lớn hơn số lượng thực tế');
    //     }

    //     if (finalMinStockLevel < 0) {
    //         throw new Error('Mức tồn kho tối thiểu không hợp lệ');
    //     }

    //     const existing =
    //         await inventoryRepository.findInventoryByProductAndBatch(
    //             finalProductId,
    //             finalBatchNumber
    //         );

    //     if (existing) {
    //         throw new Error('Sản phẩm với mã lô này đã tồn tại trong kho');
    //     }

    //     const inventoryId =
    //         await inventoryRepository.createInitialInventory({
    //             ProductID: finalProductId,
    //             Quantity: finalQuantity,
    //             AllocatedQuantity: finalAllocatedQuantity,
    //             MinStockLevel: finalMinStockLevel,
    //             LocationRack: finalLocationRack,
    //             ExpiryDate: finalExpiryDate,
    //             BatchNumber: finalBatchNumber
    //         });

    //     if (finalQuantity > 0) {
    //         await inventoryRepository.createInventoryLog({
    //             InventoryID: inventoryId,
    //             ChangeQuantity: finalQuantity,
    //             LogType: 'INIT',
    //             ReferenceID: null,
    //             PerformedBy: userId,
    //             Note: 'Khởi tạo tồn kho ban đầu'
    //         });
    //     }

    //     return await inventoryRepository.findById(inventoryId);
    // }


    /* =========================================================
       6. RESERVE STOCK AUTO
       Tự động treo hàng khi Sale tạo đơn

       Logic:
       - Tìm các lô còn hàng theo FEFO
       - Tăng AllocatedQuantity
       - Nếu không đủ hàng thì throw error

    ========================================================= */

    // async reserveStockAuto(productId, totalQty, connection) {
    //     const finalProductId = productId;
    //     let remaining = totalQty;

    //     if (!finalProductId) {
    //         throw new Error('ProductID không hợp lệ');
    //     }

    //     if (!remaining || remaining <= 0) {
    //         throw new Error('Số lượng giữ hàng không hợp lệ');
    //     }

    //     const batches =
    //         await inventoryRepository.findAvailableBatchesFEFO(
    //             finalProductId,
    //             connection
    //         );

    //     for (const batch of batches) {
    //         if (remaining <= 0) break;

    //         const available =
    //             batch.Quantity -
    //             batch.AllocatedQuantity;

    //         const take = Math.min(remaining, available);

    //         await inventoryRepository.updateAllocatedQty(
    //             batch.InventoryID,
    //             take,
    //             connection
    //         );

    //         remaining -= take;
    //     }

    //     if (remaining > 0) {
    //         throw new Error(`Sản phẩm ID ${finalProductId} không đủ hàng khả dụng.`);
    //     }

    //     return true;
    // }

    async reserveStockAuto(productId, totalQty, connection) {
        const batches = await inventoryRepository.findAvailableBatchesFEFO(productId, connection);

        let remaining = totalQty;

        for (const batch of batches) {
            if (remaining <= 0) break;

            const available = batch.Quantity - batch.AllocatedQuantity;
            const take = Math.min(remaining, available);

            await inventoryRepository.updateAllocatedQty(
                batch.InventoryID,
                take,
                connection
            );

            remaining -= take;
        }

        if (remaining > 0) {
            throw new Error(`Sản phẩm ID ${productId} không đủ hàng khả dụng.`);
        }

        return true;
    }

    /* =========================================================
       7. CONFIRM ORDER EXPORT
       Thủ kho xác nhận xuất hàng thực tế theo đơn

       Logic:
       - Lấy order_details
       - Trừ kho theo các lô đã treo
       - Ghi inventory_logs
       - Cập nhật orders.status = shipped
    ========================================================= */




    //TÚ NHƯ SỬA
    async confirmOrderExport(orderId, userId) {
        const connection = await db.getConnection();
        await connection.beginTransaction();

        try {
            // 1. lấy order items (ĐÚNG CHỖ)
            const items = await orderRepository.getOrderItems(orderId);

            if (items.length === 0) {
                throw new Error("Đơn hàng không có sản phẩm hoặc không tồn tại.");
            }

            // 2. trừ kho
            for (let item of items) {
                const success = await inventoryRepository.confirmPhysicalExportByOrder(
                    item.product_id,
                    item.quantity,
                    connection,
                    userId,
                    orderId
                );

                if (!success) {
                    throw new Error(`Không đủ hàng cho SP ${item.product_id}`);
                }
            }

            // 3. update trạng thái ORDER
            await orderRepository.updateOrderStatus(orderId, connection);

            await connection.commit();

            return {
                success: true,
                message: "Xuất kho + cập nhật SHIPPED thành công"
            };

        } catch (err) {
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }
    }


    /* =========================================================
       8. UPDATE INVENTORY
       Cập nhật số lượng tồn kho và tự đồng bộ trạng thái sản phẩm

       Dùng cho:
       - Các luồng cũ đang gọi updateInventory()
    ========================================================= */

    async updateInventory(productId, quantity) {
        const finalProductId = productId;
        const finalQuantity = quantity;

        if (!finalProductId) {
            throw new Error('ProductID không hợp lệ');
        }

        if (finalQuantity < 0) {
            throw new Error('Số lượng tồn kho không hợp lệ');
        }

        await inventoryRepository.updateQuantity(
            finalProductId,
            finalQuantity
        );

        await productRepository.syncStatusByInventory(
            finalProductId
        );
    }


    /* =========================================================
       9. SUPPLIERS - LIST
       Lấy danh sách nhà cung cấp

       Dùng cho:
       GET /api/inventory/suppliers
    ========================================================= */

    async getSuppliers() {
        return await inventoryRepository.findAllSuppliers();
    }


    /* =========================================================
       10. SUPPLIERS - CREATE
       Tạo nhà cung cấp mới

       Dùng cho:
       POST /api/inventory/suppliers
    ========================================================= */

    async createSupplier(payload, userId) {
        const {
            supplier_name,
            contact_name,
            phone_number,
            email,
            address,
            tax_code,
            status
        } = payload;

        if (!supplier_name || !supplier_name.trim()) {
            throw new Error('Tên nhà cung cấp không được để trống');
        }

        const normalizedStatus =
            status?.trim?.().toUpperCase() ||
            'ACTIVE';

        if (!['ACTIVE', 'INACTIVE'].includes(normalizedStatus)) {
            throw new Error('Trạng thái nhà cung cấp không hợp lệ');
        }

        const normalizedEmail =
            email?.trim?.() || null;

        const normalizedTaxCode =
            tax_code?.trim?.() || null;

        const normalizedPhone =
            phone_number?.trim?.() || null;

        if (
            normalizedEmail &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
        ) {
            throw new Error('Email nhà cung cấp không hợp lệ');
        }

        if (
            normalizedPhone &&
            !/^[0-9+\-\s]{8,20}$/.test(normalizedPhone)
        ) {
            throw new Error('Số điện thoại nhà cung cấp không hợp lệ');
        }

        if (normalizedEmail) {
            const existingEmail =
                await inventoryRepository.findSupplierByEmail(
                    normalizedEmail
                );

            if (existingEmail) {
                throw new Error('Email nhà cung cấp đã tồn tại');
            }
        }

        if (normalizedTaxCode) {
            const existingTaxCode =
                await inventoryRepository.findSupplierByTaxCode(
                    normalizedTaxCode
                );

            if (existingTaxCode) {
                throw new Error('Mã số thuế nhà cung cấp đã tồn tại');
            }
        }

        const supplierData = {
            supplier_name: supplier_name.trim(),
            contact_name: contact_name?.trim?.() || null,
            phone_number: normalizedPhone,
            email: normalizedEmail,
            address: address?.trim?.() || null,
            tax_code: normalizedTaxCode,
            status: normalizedStatus,
            created_by: userId,
            updated_by: userId
        };

        const supplierId =
            await inventoryRepository.createSupplier(supplierData);

        return await inventoryRepository.findSupplierById(supplierId);
    }


    /* =========================================================
       11. SUPPLIERS - UPDATE
       Cập nhật nhà cung cấp

       Hàm bổ sung, không ảnh hưởng hàm cũ.
       Dùng sau này cho PATCH /api/inventory/suppliers/:id
    ========================================================= */

    async updateSupplier(supplierId, payload, userId) {
        const id = supplierId;

        if (!id) {
            throw new Error('ID nhà cung cấp không hợp lệ');
        }

        const current =
            await inventoryRepository.findSupplierById(id);

        if (!current) {
            throw new Error('Không tìm thấy nhà cung cấp');
        }

        const supplier_name =
            payload.supplier_name?.trim?.() ||
            current.supplier_name;

        const contact_name =
            payload.contact_name?.trim?.() ||
            null;

        const phone_number =
            payload.phone_number?.trim?.() ||
            null;

        const email =
            payload.email?.trim?.() ||
            null;

        const address =
            payload.address?.trim?.() ||
            null;

        const tax_code =
            payload.tax_code?.trim?.() ||
            null;

        const status =
            payload.status?.trim?.().toUpperCase() ||
            current.status ||
            'ACTIVE';

        if (!supplier_name) {
            throw new Error('Tên nhà cung cấp không được để trống');
        }

        if (!['ACTIVE', 'INACTIVE'].includes(status)) {
            throw new Error('Trạng thái nhà cung cấp không hợp lệ');
        }

        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            throw new Error('Email nhà cung cấp không hợp lệ');
        }

        if (phone_number && !/^[0-9+\-\s]{8,20}$/.test(phone_number)) {
            throw new Error('Số điện thoại nhà cung cấp không hợp lệ');
        }

        const existingEmail =
            email
                ? await inventoryRepository.findSupplierByEmail(email)
                : null;

        if (existingEmail && existingEmail.supplier_id !== id) {
            throw new Error('Email nhà cung cấp đã tồn tại');
        }

        const existingTaxCode =
            tax_code
                ? await inventoryRepository.findSupplierByTaxCode(tax_code)
                : null;

        if (existingTaxCode && existingTaxCode.supplier_id !== id) {
            throw new Error('Mã số thuế nhà cung cấp đã tồn tại');
        }

        await inventoryRepository.updateSupplier(id, {
            supplier_name,
            contact_name,
            phone_number,
            email,
            address,
            tax_code,
            status,
            updated_by: userId
        });

        return await inventoryRepository.findSupplierById(id);
    }


    /* =========================================================
       12. SUPPLIERS - UPDATE STATUS
       Đổi trạng thái nhà cung cấp ACTIVE / INACTIVE

       Hàm bổ sung, không ảnh hưởng hàm cũ.
       Dùng sau này cho PATCH /api/inventory/suppliers/:id/status
    ========================================================= */

    async updateSupplierStatus(supplierId, status, userId) {
        const id = supplierId;

        if (!id) {
            throw new Error('ID nhà cung cấp không hợp lệ');
        }

        const normalizedStatus =
            status?.trim?.().toUpperCase();

        if (!['ACTIVE', 'INACTIVE'].includes(normalizedStatus)) {
            throw new Error('Trạng thái nhà cung cấp không hợp lệ');
        }

        const current =
            await inventoryRepository.findSupplierById(id);

        if (!current) {
            throw new Error('Không tìm thấy nhà cung cấp');
        }

        await inventoryRepository.updateSupplierStatus(
            id,
            normalizedStatus,
            userId
        );

        return await inventoryRepository.findSupplierById(id);
    }
    /* =========================================================
       19. Product - UPDATE STATUS
       Lấy chi tiết theo lô sản phẩm
    ========================================================= */
    async getLotsByProduct(productId) {
        return await inventoryRepository.findLotsByProduct(productId);
    }

    // Thêm vào trong class InventoryService ở file inventory.service.js của bạn:
    async getTotalProductsCount() {
        // Thay đổi tùy theo DB bạn xài (Dưới đây là ví dụ cho MySQL/Sequelize hoặc Knex)
        // Nếu dùng MySQL thuần: const [rows] = await db.execute('SELECT COUNT(*) as total FROM products'); return rows[0].total;
        // Tạm thời nếu chưa cấu hình DB ở service, bạn có thể return một số cứng để test, ví dụ: return 150;

        const [rows] = await db.execute('SELECT COUNT(*) as total FROM products');
        return rows[0]?.total || 0;
    }

    /* =========================================================
       20. DASHBOARD SUMMARY NUMBERS
       Lấy số liệu tổng hợp cho màn hình Dashboard của thủ kho
    ========================================================= */
    async getDashboardSummary() {
        // 1. Đếm tổng số sản phẩm độc nhất hiện có trong kho
        const [totalProducts] = await db.execute('SELECT COUNT(DISTINCT ProductID) as count FROM inventory WHERE Quantity > 0');

        // 2. Đếm số lượng lô nông sản/sản phẩm sắp hết hạn (Ví dụ: còn dưới 30 ngày)
        const [expiringSoon] = await db.execute('SELECT COUNT(*) as count FROM inventory WHERE ExpiryDate IS NOT NULL AND ExpiryDate <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) AND Quantity > 0');

        // 3. Đếm số lượng đơn hàng đang ở trạng thái chờ xuất kho/chờ vận chuyển (Ví dụ: trạng thái 'processing' hoặc 'pending')
        const [pendingOrders] = await db.execute("SELECT COUNT(*) as count FROM orders WHERE status = 'processing' OR status = 'pending'");

        // 4. Đếm số lượng phiếu nhập kho đang xử lý (Ví dụ trạng thái 'PENDING' trong bảng hàng nhập)
        const [pendingReceipts] = await db.execute("SELECT COUNT(*) as count FROM goods_receipts WHERE status = 'PENDING'");

        return {
            totalProducts: totalProducts[0]?.count || 0,
            expiringSoon: expiringSoon[0]?.count || 0,
            pendingOrders: pendingOrders[0]?.count || 0,
            pendingReceipts: pendingReceipts[0]?.count || 0
        };
    }

}

module.exports = new InventoryService();