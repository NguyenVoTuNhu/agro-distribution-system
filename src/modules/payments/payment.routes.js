const express = require('express');
const router = express.Router();
const paymentController = require('./payment.controller');
const authMiddleware = require('../../core/middlewares/auth.middleware');

// Xử lý thanh toán, xuất hóa đơn (Invoice)
router.post('/process', authMiddleware, paymentController.pay);

// Lấy báo cáo công nợ theo ID khách hàng (Dành cho kế toán)
router.get('/debt/:customerId', authMiddleware, paymentController.getDebt);

module.exports = router;