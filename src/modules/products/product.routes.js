const express = require('express');

const router = express.Router();

const productController =
    require('./product.controller');

const {
    verifyAccessToken
} = require('../../core/middlewares/auth.middleware');

const {
    authorizeRoles
} = require('../../core/middlewares/role.middleware');

/* =========================================================
   PUBLIC ROUTES
========================================================= */

/* CATEGORY WITH PRODUCTS */
router.get(
    '/categories-with-products',
    productController.getCategoriesWithProducts
);

/* SEARCH */
router.get(
    '/search',
    productController.search
);

/* CATEGORY FILTER */
router.get(
    '/category/:id',
    productController.getByCategory
);

/* =========================================================
   ADMIN ROUTES
========================================================= */

/* CATEGORIES */
router.get(
    '/categories',
    verifyAccessToken,
    authorizeRoles('WAREHOUSE_EMPLOYEE'),
    productController.getCategories
);

/* UNITS */
router.get(
    '/units',
    verifyAccessToken,
    authorizeRoles('WAREHOUSE_EMPLOYEE'),
    productController.getUnits
);

/* CREATE PRODUCT */
router.post(
    '/',
    verifyAccessToken,
    authorizeRoles('WAREHOUSE_EMPLOYEE'),
    productController.createProduct
);
/* ================== DELETE PRODUCT ================== */
router.delete(
    '/:id',
    verifyAccessToken,
    authorizeRoles('WAREHOUSE_EMPLOYEE'),
    productController.deleteProduct
);

/* =========================================================
   PRODUCT ROUTES
========================================================= */

/* GET ALL */
router.get(
    '/',
    productController.getAll
);

/* GET DETAIL -> MUST BE LAST */
router.get(
    '/:id',
    productController.getById
);

module.exports = router;