const { pool: db } = require('../../config/database');

class InventoryRepository {

    /* =========================================================
       1. INVENTORY SUMMARY
       Lấy tồn kho tổng hợp theo sản phẩm

       Dùng cho:
       - Dashboard kho
       - Màn hình tổng quan tồn kho
       - Các phần cũ đang gọi GET /api/inventory

       Lưu ý:
       - Giữ nguyên tên hàm findAll()
       - Giữ nguyên tên field trả về:
         ProductID, ProductName,
         TotalPhysicalQty,
         TotalAllocatedQty,
         TotalAvailableQty
       - Có COALESCE để sản phẩm chưa có tồn kho trả về 0 thay vì null
    ========================================================= */

    async findAll() {
        const query = `
            SELECT 
                p.ProductID,
                p.ProductName,

                COALESCE(SUM(i.Quantity), 0) AS TotalPhysicalQty,

                -- FIX: không dùng AvailableQuantity nữa
                COALESCE(SUM(i.Quantity - i.AllocatedQuantity), 0) AS TotalAvailableQty,

                COALESCE(SUM(i.AllocatedQuantity), 0) AS TotalAllocatedQty,

                COALESCE(MIN(i.MinStockLevel), 0) AS MinStockLevel,

                -- FIX: đổi tên đúng bản chất (nhiều kệ)
                COALESCE(
                    GROUP_CONCAT(DISTINCT i.LocationRack SEPARATOR ', '),
                    ''
                ) AS LocationRacks

            FROM products p
            LEFT JOIN inventory i 
                ON p.ProductID = i.ProductID

            GROUP BY p.ProductID, p.ProductName
        `;

        const [rows] = await db.query(query);
        return rows;
    }


    /* =========================================================
       2. INVENTORY DETAILS
       Lấy tồn kho chi tiết theo từng lô hàng

       Dùng cho:
       - Trang nhập hàng / quản lý kho chi tiết
       - Frontend cần hiển thị:
         SKU, CategoryName, BatchNumber,
         LocationRack, ExpiryDate,
         Quantity, AvailableQuantity

       Endpoint đề xuất:
       GET /api/inventory/details

       Lưu ý:
       - Đây là hàm mới, không ảnh hưởng findAll()
       - Không gom nhóm, mỗi dòng là 1 lô trong bảng inventory
    ========================================================= */

/* =========================================================
   2. INVENTORY DETAILS
   Lấy tồn kho chi tiết theo từng lô hàng

   Dùng cho:
   - Trang nhập hàng / quản lý kho chi tiết
   - Hiển thị cả sản phẩm đã có tồn kho và sản phẩm mới chưa có tồn kho

   Logic:
   - products là bảng gốc
   - LEFT JOIN inventory để sản phẩm chưa có tồn kho vẫn hiện
   - Nếu chưa có inventory thì Quantity = 0, AvailableQuantity = 0
========================================================= */

    async findDetails() {
        const query = `
            SELECT
                i.InventoryID,
                p.ProductID,

                p.ProductName,
                p.SKU,
                p.Price,
                p.IsActive,
                p.CategoryID,

                c.CategoryName,
                pu.Name AS UnitName,
                ps.Name AS StatusName,

                COALESCE(i.Quantity, 0) AS Quantity,
                COALESCE(i.AllocatedQuantity, 0) AS AllocatedQuantity,
                COALESCE(i.Quantity - i.AllocatedQuantity, 0) AS AvailableQuantity,
                COALESCE(i.MinStockLevel, 10) AS MinStockLevel,

                i.LocationRack,
                i.ExpiryDate,
                i.BatchNumber,
                i.UpdatedAt,

                CASE
                    WHEN i.InventoryID IS NULL THEN 0
                    ELSE 1
                END AS HasInventory

            FROM products p

            LEFT JOIN inventory i
                ON p.ProductID = i.ProductID

            LEFT JOIN category c
                ON p.CategoryID = c.CategoryID

            LEFT JOIN product_unit pu
                ON p.UnitID = pu.PUnitID

            LEFT JOIN product_status ps
                ON p.StatusID = ps.StatusID

            WHERE p.IsActive = 1

            ORDER BY
                p.ProductName ASC,
                i.ExpiryDate ASC,
                i.InventoryID ASC
        `;

        const [rows] = await db.query(query);
        return rows;
    }

    /* =========================================================
       3. INVENTORY DETAIL BY ID
       Lấy chi tiết 1 dòng tồn kho theo InventoryID

       Dùng cho:
       - Controller getById nếu có
       - Xem chi tiết 1 lô hàng
    ========================================================= */

    async findById(inventoryId) {
        const query = `
            SELECT
                i.InventoryID,
                i.ProductID,

                p.ProductName,
                p.SKU,
                p.Price,
                p.IsActive,

                c.CategoryName,
                pu.Name AS UnitName,
                ps.Name AS StatusName,

                i.Quantity,
                i.AllocatedQuantity,
                (i.Quantity - i.AllocatedQuantity) AS AvailableQuantity,
                i.MinStockLevel,
                i.LocationRack,
                i.ExpiryDate,
                i.BatchNumber,
                i.UpdatedAt

            FROM inventory i

            INNER JOIN products p
                ON i.ProductID = p.ProductID

            LEFT JOIN category c
                ON p.CategoryID = c.CategoryID

            LEFT JOIN product_unit pu
                ON p.UnitID = pu.PUnitID

            LEFT JOIN product_status ps
                ON p.StatusID = ps.StatusID

            WHERE i.InventoryID = ?

            LIMIT 1
        `;

        const [rows] = await db.query(query, [inventoryId]);
        return rows[0] || null;
    }


    /* =========================================================
       4. FIND INVENTORY BY PRODUCT + BATCH
       Tìm dòng tồn kho theo sản phẩm và mã lô

       Dùng cho:
       - Khởi tạo tồn kho ban đầu
       - Nhập hàng theo lô
       - Tránh tạo trùng ProductID + BatchNumber
    ========================================================= */

    // async findInventoryByProductAndBatch(productId, batchNumber, connection = null) {
    //     const executor = connection || db;

    //     const query = `
    //         SELECT *
    //         FROM inventory
    //         WHERE ProductID = ?
    //           AND BatchNumber = ?
    //         LIMIT 1
    //     `;

    //     const [rows] = await executor.query(query, [
    //         productId,
    //         batchNumber
    //     ]);

    //     return rows[0] || null;
    // }


    /* =========================================================
       5. FIND AVAILABLE BATCHES FEFO
       Tìm các lô còn hàng khả dụng theo FEFO

       FEFO = First Expired First Out
       Lô nào hết hạn sớm hơn thì xuất trước

       Dùng cho:
       - Giữ hàng khi sale tạo đơn
       - Xuất kho
       - Confirm xuất kho

       Lưu ý:
       - Có FOR UPDATE để khóa dòng khi chạy transaction
       - Giữ nguyên tên hàm cũ
    ========================================================= */

    async findAvailableBatchesFEFO(productId, connection) {
        const query = `
            SELECT * FROM inventory 
            WHERE ProductID = ? AND (Quantity - AllocatedQuantity) > 0
            ORDER BY 
                CASE WHEN ExpiryDate IS NULL THEN 1 ELSE 0 END,
                ExpiryDate ASC,
                InventoryID ASC
            FOR UPDATE
        `;
        const executor = connection || db;
        const [rows] = await executor.query(query, [productId]);
        return rows;
    }

    /* =========================================================
       6. UPDATE ALLOCATED QUANTITY
       Cập nhật số lượng treo / giữ hàng

       Dùng cho:
       - Khi sale tạo đơn: tăng AllocatedQuantity
       - Khi hủy đơn hoặc xuất kho: giảm AllocatedQuantity

       changeQty:
       - Số dương: tăng giữ hàng
       - Số âm: giảm giữ hàng
    ========================================================= */

    async updateAllocatedQty(inventoryId, changeQty, connection) {
        const query = `
            UPDATE inventory 
            SET AllocatedQuantity = AllocatedQuantity + ?, UpdatedAt = NOW() 
            WHERE InventoryID = ?`;
        const [result] = await connection.query(query, [changeQty, inventoryId]);
        return result.affectedRows > 0;
    }


    /* =========================================================
       7. CONFIRM PHYSICAL EXPORT BY ORDER
       Xác nhận xuất kho thực tế theo đơn hàng

       Sửa lỗi: Hệ thống báo không đủ hàng do lệch AllocatedQuantity.
       Logic mới:
       - Bước 1: Ưu tiên tìm các lô đã giữ hàng (AllocatedQuantity > 0) để trừ trước.
       - Bước 2: Nếu vẫn thiếu (do lúc đặt đơn chưa kịp allocated), tự động quét tiếp 
                 các lô còn hàng khả dụng thực tế để trừ nốt, không chặn xuất kho của thủ kho.
    ========================================================= */

    async confirmPhysicalExportByOrder(productId, totalQty, connection, userId, orderId) {
        let remaining = totalQty;

        // --- BƯỚC 1: ƯU TIÊN TRỪ TRÊN CÁC LÔ ĐÃ ĐƯỢC GIỮ HÀNG (ALLOCATED) ---
        const [allocatedBatches] = await connection.query(
            `SELECT InventoryID, Quantity, AllocatedQuantity 
             FROM inventory 
             WHERE ProductID = ? AND AllocatedQuantity > 0 
             ORDER BY 
                CASE WHEN ExpiryDate IS NULL THEN 1 ELSE 0 END,
                ExpiryDate ASC
             FOR UPDATE`,
            [productId]
        );

        for (const batch of allocatedBatches) {
            if (remaining <= 0) break;

            const take = Math.min(remaining, batch.AllocatedQuantity);

            await connection.query(
                `UPDATE inventory 
                 SET Quantity = Quantity - ?, 
                     AllocatedQuantity = AllocatedQuantity - ?, 
                     UpdatedAt = NOW() 
                 WHERE InventoryID = ?`,
                [take, take, batch.InventoryID]
            );

            await connection.query(
                `INSERT INTO inventory_logs (
                    InventoryID, LogType, ChangeQuantity, ReferenceID, PerformedBy, Note, CreatedAt
                ) VALUES (?, 'EXPORT', ?, ?, ?, ?, NOW())`,
                [batch.InventoryID, -take, orderId, userId, `Xuất kho thực tế (Trừ hàng giữ chỗ) cho đơn hàng #${orderId}`]
            );

            remaining -= take;
        }

        // --- BƯỚC 2: NẾU VẪN THIẾU HÀNG (DỮ LIỆU ALLOCATED BỊ LỆCH), QUÉT TIẾP QUA KHO THỰC TẾ ---
        if (remaining > 0) {
            const [availableBatches] = await connection.query(
                `SELECT InventoryID, Quantity, AllocatedQuantity, (Quantity - AllocatedQuantity) AS AvailableQty
                 FROM inventory 
                 WHERE ProductID = ? AND (Quantity - AllocatedQuantity) > 0
                 ORDER BY 
                    CASE WHEN ExpiryDate IS NULL THEN 1 ELSE 0 END,
                    ExpiryDate ASC
                 FOR UPDATE`,
                [productId]
            );

            for (const batch of availableBatches) {
                if (remaining <= 0) break;

                const take = Math.min(remaining, batch.AvailableQty);

                await connection.query(
                    `UPDATE inventory 
                     SET Quantity = Quantity - ?, 
                         UpdatedAt = NOW() 
                     WHERE InventoryID = ?`,
                    [take, batch.InventoryID]
                );

                await connection.query(
                    `INSERT INTO inventory_logs (
                        InventoryID, LogType, ChangeQuantity, ReferenceID, PerformedBy, Note, CreatedAt
                    ) VALUES (?, 'EXPORT', ?, ?, ?, ?, NOW())`,
                    [batch.InventoryID, -take, orderId, userId, `Xuất kho thực tế (Trừ trực tiếp tồn khả dụng) cho đơn hàng #${orderId}`]
                );

                remaining -= take;
            }
        }

        // Nếu remaining === 0 nghĩa là đã xuất đủ số lượng hàng theo yêu cầu đơn hàng
        return remaining === 0;
    }


    /* =========================================================
       8. CREATE INITIAL INVENTORY
       Khởi tạo dòng tồn kho ban đầu

       Dùng cho:
       - POST /api/inventory
       - Tạo dòng tồn kho cho sản phẩm mới
       - Thiết lập kệ, lô, hạn dùng ban đầu

       Lưu ý:
       - Hàm này không phá logic nhập hàng
       - Nhập hàng thực tế sau này nên đi qua goods_receipts
    ========================================================= */

    // async createInitialInventory(data, connection = null) {
    //     const executor = connection || db;

    //     const query = `
    //         INSERT INTO inventory (
    //             ProductID,
    //             Quantity,
    //             AllocatedQuantity,
    //             MinStockLevel,
    //             LocationRack,
    //             ExpiryDate,
    //             BatchNumber
    //         )
    //         VALUES (?, ?, ?, ?, ?, ?, ?)
    //     `;

    //     const params = [
    //         data.ProductID,
    //         data.Quantity || 0,
    //         data.AllocatedQuantity || 0,
    //         data.MinStockLevel || 10,
    //         data.LocationRack || null,
    //         data.ExpiryDate || null,
    //         data.BatchNumber || 'LO-TAM-THOI'
    //     ];

    //     const [result] = await executor.query(query, params);
    //     return result.insertId;
    // }


    /* =========================================================
       9. UPDATE INVENTORY QUANTITY
       Cập nhật Quantity trực tiếp theo ProductID

       Giữ nguyên tên hàm updateQuantity()
       Sửa lỗi:
       - File đang khai báo db
       - Không có biến pool
       - Vì vậy dùng db.execute()

       Lưu ý:
       - Hàm này cập nhật theo ProductID, nếu 1 sản phẩm có nhiều lô
         thì nó sẽ cập nhật tất cả lô của sản phẩm đó.
       - Không nên dùng cho nghiệp vụ nhập/xuất theo lô.
    ========================================================= */

    async updateQuantity(productId, quantity) {
        const sql = `
            UPDATE inventory
            SET
                Quantity = ?,
                UpdatedAt = NOW()
            WHERE ProductID = ?
        `;

        await db.execute(sql, [
            quantity,
            productId
        ]);
    }


    /* =========================================================
       10. INVENTORY LOGS
       Ghi log biến động kho

       Giữ nguyên tên hàm createLog()
       Dùng cho:
       - IMPORT
       - EXPORT
       - INIT
       - ADJUST

       Hàm này nhận object logData.
       Ví dụ:
       {
         InventoryID,
         ChangeQuantity,
         LogType,
         ReferenceID,
         PerformedBy,
         Note
       }
    ========================================================= */

    async createLog(logData, connection) {
        const query = `INSERT INTO inventory_logs SET ?, CreatedAt = NOW()`; // FIX: CreatedAt
        const executor = connection || db;
        const [result] = await executor.query(query, logData);
        return result.insertId;
    }


    /* =========================================================
       11. CREATE INVENTORY LOG EXPLICIT
       Ghi log bằng field rõ ràng

       Dùng cho:
       - Service mới
       - Tránh lỗi sai tên cột khi truyền object
       - Không thay thế createLog(), chỉ bổ sung
    ========================================================= */

    async createInventoryLog(data, connection = null) {
        const executor = connection || db;

        const query = `
            INSERT INTO inventory_logs (
                InventoryID,
                ChangeQuantity,
                LogType,
                ReferenceID,
                PerformedBy,
                Note,
                CreatedAt
            )
            VALUES (?, ?, ?, ?, ?, ?, NOW())
        `;

        const params = [
            data.InventoryID,
            data.ChangeQuantity,
            data.LogType,
            data.ReferenceID || null,
            data.PerformedBy || null,
            data.Note || null
        ];

        const [result] = await executor.query(query, params);
        return result.insertId;
    }


    /* =========================================================
       12. SUPPLIERS - LIST
       Lấy danh sách nhà cung cấp

       Dùng cho:
       GET /api/inventory/suppliers
    ========================================================= */

    async findAllSuppliers() {
        const sql = `
            SELECT
                supplier_id,
                supplier_name,
                contact_name,
                phone_number,
                email,
                address,
                tax_code,
                status,
                created_by,
                updated_by,
                created_at,
                updated_at
            FROM suppliers
            ORDER BY created_at DESC
        `;

        const [rows] = await db.execute(sql);
        return rows;
    }


    /* =========================================================
       13. SUPPLIERS - FIND BY ID
       Lấy chi tiết 1 nhà cung cấp
    ========================================================= */

    async findSupplierById(supplierId) {
        const sql = `
            SELECT
                supplier_id,
                supplier_name,
                contact_name,
                phone_number,
                email,
                address,
                tax_code,
                status,
                created_by,
                updated_by,
                created_at,
                updated_at
            FROM suppliers
            WHERE supplier_id = ?
            LIMIT 1
        `;

        const [rows] = await db.execute(sql, [supplierId]);
        return rows[0] || null;
    }


    /* =========================================================
       14. SUPPLIERS - FIND BY EMAIL
       Kiểm tra trùng email nhà cung cấp
    ========================================================= */

    async findSupplierByEmail(email) {
        const sql = `
            SELECT
                supplier_id,
                supplier_name,
                email
            FROM suppliers
            WHERE email = ?
            LIMIT 1
        `;

        const [rows] = await db.execute(sql, [email]);
        return rows[0] || null;
    }


    /* =========================================================
       15. SUPPLIERS - FIND BY TAX CODE
       Kiểm tra trùng mã số thuế
    ========================================================= */

    async findSupplierByTaxCode(taxCode) {
        const sql = `
            SELECT
                supplier_id,
                supplier_name,
                tax_code
            FROM suppliers
            WHERE tax_code = ?
            LIMIT 1
        `;

        const [rows] = await db.execute(sql, [taxCode]);
        return rows[0] || null;
    }


    /* =========================================================
       16. SUPPLIERS - CREATE
       Tạo nhà cung cấp mới

       Dùng cho:
       POST /api/inventory/suppliers
    ========================================================= */

    async createSupplier(data) {
        const sql = `
            INSERT INTO suppliers (
                supplier_name,
                contact_name,
                phone_number,
                email,
                address,
                tax_code,
                status,
                created_by,
                updated_by
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const params = [
            data.supplier_name,
            data.contact_name,
            data.phone_number,
            data.email,
            data.address,
            data.tax_code,
            data.status,
            data.created_by,
            data.updated_by
        ];

        const [result] = await db.execute(sql, params);
        return result.insertId;
    }


    /* =========================================================
       17. SUPPLIERS - UPDATE
       Cập nhật thông tin nhà cung cấp

       Hàm bổ sung, không ảnh hưởng hàm cũ.
       Dùng sau này nếu làm màn sửa nhà cung cấp.
    ========================================================= */

    async updateSupplier(supplierId, data) {
        const sql = `
            UPDATE suppliers
            SET
                supplier_name = ?,
                contact_name = ?,
                phone_number = ?,
                email = ?,
                address = ?,
                tax_code = ?,
                status = ?,
                updated_by = ?,
                updated_at = NOW()
            WHERE supplier_id = ?
        `;

        const params = [
            data.supplier_name,
            data.contact_name,
            data.phone_number,
            data.email,
            data.address,
            data.tax_code,
            data.status,
            data.updated_by,
            supplierId
        ];

        const [result] = await db.execute(sql, params);
        return result.affectedRows > 0;
    }


    /* =========================================================
       18. SUPPLIERS - UPDATE STATUS
       Đổi trạng thái nhà cung cấp

       ACTIVE / INACTIVE
       Không xóa cứng để giữ lịch sử nhập hàng.
    ========================================================= */

    async updateSupplierStatus(supplierId, status, updatedBy) {
        const sql = `
            UPDATE suppliers
            SET
                status = ?,
                updated_by = ?,
                updated_at = NOW()
            WHERE supplier_id = ?
        `;

        const [result] = await db.execute(sql, [
            status,
            updatedBy,
            supplierId
        ]);

        return result.affectedRows > 0;
    }

    /* =========================================================
       19. Product - UPDATE STATUS
       Lấy chi tiết theo lô sản phẩm
    ========================================================= */

    async findLotsByProduct(productId) {
        const query = `
            SELECT 
                InventoryID,
                ProductID,
                Quantity,
                AllocatedQuantity,
                (Quantity - AllocatedQuantity) AS AvailableQty,
                LocationRack,
                BatchNumber,
                ExpiryDate,

                -- FIX: thêm trạng thái hạn sử dụng (rất hữu ích cho FE)
                CASE 
                    WHEN ExpiryDate IS NULL THEN 'NO_EXPIRY'
                    WHEN ExpiryDate < CURDATE() THEN 'EXPIRED'
                    WHEN ExpiryDate < DATE_ADD(CURDATE(), INTERVAL 7 DAY) THEN 'WARNING'
                    ELSE 'OK'
                END AS ExpiryStatus,

                UpdatedAt
            FROM inventory
            WHERE ProductID = ?
            ORDER BY 
                CASE WHEN ExpiryDate IS NULL THEN 1 ELSE 0 END,
                ExpiryDate ASC
        `;

        const [rows] = await db.query(query, [productId]);
        return rows;
    }
}

module.exports = new InventoryRepository();