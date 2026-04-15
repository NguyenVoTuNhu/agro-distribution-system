const express = require('express');
const router = express.Router();
const productController = require('./product.controller');


// Chưa bật xác thực
//--------------------------------------------------------------
// Dùng cho phía đại lý (custommer)
//--------------------------------------------------------------


    // Lọc sản phẩm theo danh mục 
    router.get('/category/:id', productController.getByCategory);

    //Lấy danh mục sản phẩm
    router.get('/categories-with-products', productController.getCategoriesWithProducts);

    // Xem 
    router.get('/', productController.getAll);

    // Tìm kiếm
    router.get('/:id', productController.getById);


//---------------------------------------------------------------
// Người quản lý sản phẩm
//---------------------------------------------------------------

    // Tạo sản phẩm mới 
    router.post('/', productController.create);


// --------------------------------------------------------------------------
module.exports = router;