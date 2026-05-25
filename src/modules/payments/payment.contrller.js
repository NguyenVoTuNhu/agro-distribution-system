const paymentService = require('./payment.service');

class PaymentController {
    async pay(req, res) {
        try {
            const { order_id, amount, method, total_amount } = req.body;
            const result = await paymentService.processPayment(order_id, amount, method, total_amount);
            res.status(200).json(result);
        } catch (error) {
            res.status(400).json({ success: false, message: error.message });
        }
    }
}

module.exports = new PaymentController();