const express = require('express');
const router = express.Router();

const { verifyPageAuth } = require('../../core/middlewares/verifyPageAuth.middleware');
const { authorizeRoles } = require('../../core/middlewares/role.middleware');

const productService = require('../../modules/products/product.service');

/* =========================================================
   PRODUCT MANAGER GUARD
========================================================= */
const productManagerGuard = [
  verifyPageAuth,
  authorizeRoles('PRODUCT_MANAGER')
];

/* =========================================================
   APPLY GLOBAL GUARD
========================================================= */
router.use(productManagerGuard);

/* =========================================================
   DASHBOARD
   GET /product-manager/dashboard
========================================================= */
router.get('/dashboard', (req, res) => {
  res.render('product-manager/dashboard', {
    title: 'Dashboard quản lý sản phẩm',
    user: req.user,
    activeMenu: 'dashboard'
  });
});

/* =========================================================
   PRODUCT MANAGEMENT
   GET /product-manager/products
========================================================= */
router.get('/products', async (req, res) => {
  try {
    const categories = await productService.getCategoriesFromProducts();

    return res.render('product-manager/products', {
      title: 'Quản lý sản phẩm',
      user: req.user,
      categories,
      activeMenu: 'products'
    });

  } catch (err) {
    console.error('❌ Product manager products page error:', err.message);

    return res.render('product-manager/products', {
      title: 'Quản lý sản phẩm',
      user: req.user,
      categories: [],
      activeMenu: 'products'
    });
  }
});

/* =========================================================
   PROFILE
   GET /product-manager/profile
========================================================= */
router.get('/profile', (req, res) => {
  res.render('product-manager/profile', {
    title: 'Thông tin cá nhân',
    user: req.user,
    activeMenu: 'profile'
  });
});




module.exports = router;