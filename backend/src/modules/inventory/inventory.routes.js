const express = require('express');
const router = express.Router();
const inventoryController = require('./inventory.controller');

router.get('/', inventoryController.getAll);
router.get('/:id', inventoryController.getById);
router.post('/', inventoryController.create);

module.exports = router;
