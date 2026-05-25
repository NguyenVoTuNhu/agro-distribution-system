const { pool: db } = require('../../config/database');

class OrderRepository {

    // ================= CREATE ORDER =================
    async createOrder(orderData, connection) {
        const {
            customer_id,
            staff_id,
            create_by,
            total_amount,
            shipping_address
        } = orderData;

        const query = `
            INSERT INTO orders 
            (customer_id, staff_id, create_by, total_amount, shipping_address, status, created_at)
            VALUES (?, ?, ?, ?, ?, 'PENDING', NOW())
        `;

        const params = [
            customer_id,
            staff_id,
            create_by,
            total_amount,
            shipping_address
        ];

        const [result] = await connection.execute(query, params);
        return result.insertId;
    }


    // ================= ORDER DETAIL =================
    async createOrderDetail(orderId, item, connection) {
        const query = `
            INSERT INTO order_details 
            (order_id, product_id, quantity, price)
            VALUES (?, ?, ?, ?)
        `;

        await connection.execute(query, [
            orderId,
            item.product_id,
            item.quantity,
            item.price
        ]);
    }


    // ================= UPDATE CUSTOMER DEBT =================
    async updateCustomerDebt(customerId, amount, connection) {
        const query = `
            UPDATE customers 
            SET current_debt = current_debt + ?
            WHERE customer_id = ?
        `;

        await connection.execute(query, [amount, customerId]);
    }


    // ================= GET ALL ORDERS (JOIN UI) =================
    async findAll() {
        const query = `
            SELECT 
                o.order_id,
                o.created_at,
                o.total_amount,
                o.status,

                o.staff_id,
                u.email AS created_by_email,

                o.customer_id,
                c.company_name AS customer_name,

                COUNT(od.order_detail_id) AS total_items,
                SUM(od.quantity) AS total_quantity

            FROM orders o
            LEFT JOIN users u ON o.staff_id = u.id
            LEFT JOIN customers c ON o.customer_id = c.customer_id
            LEFT JOIN order_details od ON o.order_id = od.order_id

            GROUP BY 
                o.order_id,
                o.created_at,
                o.total_amount,
                o.status,
                o.staff_id,
                u.email,
                o.customer_id,
                c.company_name

            ORDER BY o.created_at DESC
        `;

        const [rows] = await db.query(query);
        return rows;
    }


    // ================= GET BY ID =================
    async findById(id) {

        // 1. Lấy thông tin đơn hàng
        const orderQuery = `
            SELECT 
                o.*,
                u.email AS created_by_email,
                c.company_name AS customer_name
            FROM orders o
            LEFT JOIN users u ON o.staff_id = u.id
            LEFT JOIN customers c ON o.customer_id = c.customer_id
            WHERE o.order_id = ?
        `;

        const [orderRows] = await db.query(orderQuery, [id]);
        const order = orderRows[0];

        if (!order) return null;

        // 2. Lấy chi tiết sản phẩm trong đơn
        const itemsQuery = `
            SELECT 
                od.order_detail_id,
                od.product_id,
                p.ProductName,
                od.quantity,
                od.price,
                (od.quantity * od.price) AS subtotal
            FROM order_details od
            LEFT JOIN products p ON od.product_id = p.ProductID
            WHERE od.order_id = ?
        `;

        const [items] = await db.query(itemsQuery, [id]);

        return {
            ...order,
            items
        };
    }

    // ================= GET PRODUCT PRICE =================
    async getProductPrice(productId, connection) {
        const [rows] = await connection.execute(
            `SELECT Price FROM products WHERE ProductID = ?`,
            [productId]
        );
        return rows[0];
    }

    // ================= GET CUSTOMER FOR UPDATE =================
    async getCustomerForUpdate(customerId, connection) {
        const [rows] = await connection.execute(
            `SELECT current_debt, credit_limit 
            FROM customers 
            WHERE customer_id = ? FOR UPDATE`,
            [customerId]
        );
        return rows[0];
    }

    // ================= INSERT DEBT LOG =================
    async createDebtLog(data, connection) {
        const [result] = await connection.execute(
            `INSERT INTO debt_logs 
            (customer_id, order_id, type, amount, description)
            VALUES (?, ?, 'INCREASE', ?, ?)`,
            [
                data.customer_id,
                data.order_id,
                data.amount,
                data.description
            ]
        );
        return result.insertId;
    }

    async updateOrderStatus(orderId, connection) {
        await connection.execute(
            `UPDATE orders 
            SET status = 'SHIPPED', updated_at = NOW()
            WHERE order_id = ?`,
            [orderId]
        );
    }

    // ================= GET ORDER ITEMS FOR EXPORT =================
    async getOrderItems(orderId, connection) {
        const query = `
            SELECT 
                order_detail_id,
                product_id,
                quantity,
                price
            FROM order_details
            WHERE order_id = ?
        `;

        // Nếu ở tầng Service có truyền vào connection (khi chạy Transaction) thì dùng connection, ngược lại dùng pool db mặc định
        const client = connection || db;
        const [rows] = await client.execute(query, [orderId]);
        
        return rows;
    }
}

module.exports = new OrderRepository();