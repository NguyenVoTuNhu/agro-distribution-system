const productService = require('./product.service');

/* ================== HELPERS ================== */
const toInt = (value) => {
  const num = parseInt(value);
  return isNaN(num) ? null : num;
};

const badRequest = (res, message) => {
  return res.status(400).json({
    success: false,
    message
  });
};

/* ================== CONTROLLER ================== */
const productController = {

  /* ================== GET ALL ================== */
  async getAll(req, res, next) {
    try {
      const {
        page = 1,
        limit = 10,
        keyword = "",
        categoryId,
        sort = "newest"
      } = req.query;

      const data = await productService.findAll({
        page: Number(page),
        limit: Number(limit),
        keyword: keyword.trim(),
        categoryId: toInt(categoryId),
        sort
      });

      res.json({ success: true, data });

    } catch (err) {
      next(err);
    }
  },

  /* ================== SEARCH ================== */
  async search(req, res, next) {
    try {
      const q = (req.query.q || "").trim();

      if (!q) return badRequest(res, "Thiếu từ khóa tìm kiếm");

      const data = await productService.search(q);

      res.json({ success: true, data });

    } catch (err) {
      next(err);
    }
  },

  /* ================== GET BY ID ================== */
  async getById(req, res, next) {
    try {
      const id = toInt(req.params.id);

      if (!id) return badRequest(res, "ID không hợp lệ");

      const product = await productService.findById(id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy sản phẩm"
        });
      }

      res.json({ success: true, data: product });

    } catch (err) {
      next(err);
    }
  },

  /* ================== CREATE ================== */  
  async createProduct(req, res) {

        try {

            const productData = req.body;

            const newProduct = await productService.createProduct(productData);

            return res.status(201).json({
                success: true,
                message: 'Tạo sản phẩm thành công',
                data: newProduct
            });

        } catch (error) {

            return res.status(400).json({
                success: false,
                message: error.message
            });
        }
    },

  /* ================== GET BY CATEGORY ================== */
  async getByCategory(req, res, next) {
    try {
      const categoryId = toInt(req.params.id);

      if (!categoryId) {
        return badRequest(res, "Category ID không hợp lệ");
      }

      const products = await productService.getByCategory(categoryId);

      res.json({ success: true, data: products });

    } catch (err) {
      next(err);
    }
  },

  /* ================== CATEGORY + PRODUCTS ================== */
  async getCategoriesWithProducts(req, res, next) {
    try {
      const data = await productService.getCategoriesWithProducts();

      res.json({ success: true, data });

    } catch (err) {
      next(err);
    }
  },

/* =========================================================
  GET CATEGORIES
========================================================= */
    async getCategories(req, res) {

        try {

            const data =
                await productService.getCategories();

            res.json({
                success: true,
                data
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message: 'Load categories failed'
            });
        }
    },
/* =========================================================
   GET UNITS
========================================================= */
    async getUnits(req, res) {

        try {

            const data =
                await productService.getUnits();

            res.json({
                success: true,
                data
            });

        } catch (error) {
            console.error(error);

            res.status(500).json({
                success: false,
                message: 'Load units failed'
            });
    }
  },


  /* ================== DELETE PRODUCT (SOFT DELETE) ================== */
    async deleteProduct(req, res) {
        try {
            const id = Number(req.params.id);

            if (isNaN(id)) {
                return res.status(400).json({
                    success: false,
                    message: 'ID không hợp lệ'
                });
            }

            await productService.deleteProduct(id);

            return res.json({
                success: true,
                message: 'Xóa sản phẩm thành công'
            });

        } catch (err) {
            return res.status(500).json({
                success: false,
                message: err.message
            });
        }
    },
  

};

module.exports = productController;