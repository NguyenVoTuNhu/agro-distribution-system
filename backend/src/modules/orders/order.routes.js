const express = require('express');
const router = express.Router();
const orderController = require('./order.controller');

router.get('/', orderController.getAll);
router.get('/:id', orderController.getById);
router.post('/', orderController.create);

module.exports = router;
