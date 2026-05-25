const express = require('express');
const router = express.Router();
const ImportRequestController = require('./importRequest.controller');
const { verifyAccessToken } = require('../../core/middlewares/auth.middleware');
const { authorizeRoles } = require('../../core/middlewares/role.middleware');

// Warehouse Employee tạo phiếu
router.post('/', 
    verifyAccessToken, 
    authorizeRoles(['WAREHOUSE_EMPLOYEE']), 
    ImportRequestController.createRequest
);

// Director duyệt phiếu
router.patch('/:id/approve', 
    verifyAccessToken, 
    authorizeRoles(['DIRECTOR']), 
    ImportRequestController.approveRequest
);

module.exports = router;