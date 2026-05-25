const paymentRepository = require('./payment.repository');
const db = require('../../config/database');

class PaymentService {
    async processPayment(paymentData) {
        const { order_id, amount, method, total_amount } = paymentData;

        // Tạo hóa đơn
        await paymentRepository.createInvoice(order_id, total_amount);

        // Lưu thông tin thanh toán
        await paymentRepository.createPayment({ order_id, amount, method });

        // Cập nhật trạng thái đơn hàng sang 'completed' nếu thanh toán đủ
        if (amount >= total_amount) {
            await db.query('UPDATE Orders SET status = "completed" WHERE order_id = ?', [order_id]);
        }

        return { success: true };
    }
}

module.exports = new PaymentService();