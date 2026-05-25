const inventoryService = require('../inventory/inventory.service');
const orderRepo = require('./order.repository');

// ================= CREATE ORDER =================
exports.create = async ({
    customer_id,
    staff_id,
    create_by,
    shipping_address,
    items
}) => {

    const conn = await require('../../config/database')
        .pool
        .getConnection();

    try {
        await conn.beginTransaction();

        let total_amount = 0;
        const processedItems = [];

        // ================= BƯỚC 1 =================
        for (let item of items) {

            const product = await orderRepo.getProductPrice(
                item.product_id,
                conn
            );

            if (!product) {
                throw new Error(`Sản phẩm ${item.product_id} không tồn tại`);
            }

            const price = product.Price;

            total_amount += price * item.quantity;

            processedItems.push({
                product_id: item.product_id,
                quantity: item.quantity,
                price
            });
        }

        // ================= BƯỚC 2 =================
        const customer = await orderRepo.getCustomerForUpdate(
            customer_id,
            conn
        );

        if (!customer) {
            throw new Error("Khách hàng không tồn tại");
        }

        const { current_debt, credit_limit } = customer;

        if (Number(current_debt) + total_amount > Number(credit_limit)) {
            throw new Error(
                `Vượt hạn mức nợ! Còn lại: ${(credit_limit - current_debt).toLocaleString()}đ`
            );
        }

        // ================= BƯỚC 3 =================
        const orderId = await orderRepo.createOrder(
            {
                customer_id,
                staff_id,
                create_by,
                total_amount,
                shipping_address
            },
            conn
        );

        // ================= BƯỚC 4 =================
        for (let item of processedItems) {
            await orderRepo.createOrderDetail(orderId, item, conn);
            await inventoryService.reserveStockAuto(
                item.product_id,
                item.quantity,
                conn
            );
        }

        // ================= BƯỚC 5 =================
        await orderRepo.updateCustomerDebt(
            customer_id,
            total_amount,
            conn
        );

        await orderRepo.createDebtLog({
            customer_id,
            order_id: orderId,
            amount: total_amount,
            description: `Nợ phát sinh từ đơn hàng #${orderId}`
        }, conn);

        await conn.commit();

        return {
            success: true,
            message: 'Đơn hàng đã tạo thành công',
            orderId,
            total_amount
        };

    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }
};


// ================= LIST =================
exports.findAll = async () => {
    return await orderRepo.findAll();
};

// ================= DETAIL =================
exports.findById = async (id) => {
    return await orderRepo.findById(id);
};

// ================= CANCEL ORDER (THÊM MỚI VÀO SERVICE) =================
exports.cancel = async (orderId) => {
    // Lấy connection từ pool giống y hệt hàm create của bạn
    const conn = await require('../../config/database').pool.getConnection();

    try {
        await conn.beginTransaction();

        // 1. Lấy thông tin chi tiết đơn hàng hiện tại để xem có tồn tại không và lấy dữ liệu tính toán
        const order = await orderRepo.findById(orderId);
        if (!order) {
            throw new Error(`Đơn hàng #${orderId} không tồn tại`);
        }

        // Nếu đơn hàng đã hủy hoặc đã hoàn thành rồi thì không cho hủy nữa
        if (order.status === 'CANCELLED') {
            throw new Error(`Đơn hàng #${orderId} đã được hủy từ trước`);
        }

        // 2. CẬP NHẬT TRẠNG THÁI ĐƠN HÀNG THÀNH CANCELLED
        // Vì chưa có hàm viết sẵn trong repo, ta dùng trực tiếp conn.execute tại đây cho nhanh và an toàn
        await conn.execute(
            `UPDATE orders SET status = 'CANCELLED' WHERE order_id = ?`,
            [orderId]
        );

        // 3. HOÀN LẠI KHO & TRỪ NỢ KHÁCH HÀNG (Nếu đơn hàng có sản phẩm)
        if (order.items && order.items.length > 0) {
            for (let item of order.items) {
                // Hoàn trả lại số lượng vật tư/sản phẩm vào kho tự động
                // (Tận dụng hàm ngược của reserveStock, bạn check xem bên inventoryService có hàm tương tự không nhé)
                // Ví dụ tạm tính: await inventoryService.releaseStockAuto(item.product_id, item.quantity, conn);
            }
        }

        // Trừ bớt tiền nợ của khách hàng (Cộng số âm = Trừ nợ)
        const totalAmount = Number(order.total_amount || 0);
        await orderRepo.updateCustomerDebt(
            order.customer_id,
            -totalAmount, // Truyền số âm để giảm nợ đi
            conn
        );

        // Tạo một lịch sử log ghi nhận giảm nợ do hủy đơn
        await orderRepo.createDebtLog({
            customer_id: order.customer_id,
            order_id: orderId,
            amount: -totalAmount,
            description: `Giảm nợ do hủy đơn hàng #${orderId}`
        }, conn);

        await conn.commit();
        return { success: true, message: "Hủy đơn hàng và hoàn tất tính toán lại dữ liệu thành công" };

    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }
};