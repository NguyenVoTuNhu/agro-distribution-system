const db = require('../../config/database');

class PaymentRepository {
    async createInvoice(orderId, total) {
        const query = `INSERT INTO Invoices (order_id, total, create_date) VALUES (?, ?, NOW())`;
        const [result] = await db.query(query, [orderId, total]);
        return result.insertId;
    }

    async createPayment(data) {
        const query = `
            INSERT INTO Payments (order_id, amount, method, payment_date, status)
            VALUES (?, ?, ?, NOW(), 'completed')
        `;
        await db.query(query, [data.order_id, data.amount, data.method]);
    }

    // Lấy báo cáo công nợ đại lý
    async getCustomerDebt(customerId) {
        const query = `
            SELECT 
                (SELECT SUM(total_amount) FROM Orders WHERE customer_id = ?) as total_ordered,
                (SELECT SUM(amount) FROM Payments p JOIN Orders o ON p.order_id = o.order_id WHERE o.customer_id = ?) as total_paid
        `;
        const [rows] = await db.query(query, [customerId, customerId]);
        return rows[0];
    }
}

module.exports = new PaymentRepository();