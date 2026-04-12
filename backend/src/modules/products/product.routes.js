const express = require('express');
const router = express.Router();
const productController = require('./product.controller');


// Chưa bật xác thực
//--------------------------------------------------------------
// Dùng cho phía đại lý (custommer)
//--------------------------------------------------------------


    //Xem trang chủ
    router.get('/dashboard', productController.getDashboard);

    // Xem 
    router.get('/', productController.getAll);

    // Tìm kiếm
    router.get('/:id', productController.getById);


//---------------------------------------------------------------
// Người quản lý sản phẩm
//---------------------------------------------------------------

    // Tạo sản phẩm mới 
    router.post('/', productController.create);
    
    // Tạo sản phẩm mới 
    router.post('/', productController.create);
    
    // Tạo sản phẩm mới 
    router.post('/', productController.create);
    
    // Tạo sản phẩm mới 
    router.post('/', productController.create);


// --------------------------------------------------------------------------
module.exports = router;