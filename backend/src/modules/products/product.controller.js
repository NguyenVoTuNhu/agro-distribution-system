const productService = require('./product.service');

const productController = {

  /* ================== GET ALL ================== */
  async getAll(req, res, next) {
    try {
      const data = await productService.findAll();
      res.json(data);
    } catch (err) {
      next(err);
    }
  },

  /* ================== GET BY ID ================== */
  async getById(req, res, next) {
    try {
      const id = Number(req.params.id);
      const product = await productService.findById(id);

      if (!product) {
        return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
      }

      res.json(product);
    } catch (err) {
      next(err);
    }
  },

  /* ================== CREATE ================== */
  async create(req, res, next) {
    try {
      const created = await productService.create(req.body);

      res.status(201).json({
        message: 'Tạo sản phẩm thành công',
        data: created
      });
    } catch (err) {
      res.status(400).json({
        message: err.message
      });
    }
  },

  /* ================== GET BY CATEGORY ================== */
  async getByCategory(req, res, next) {
    try {
      const categoryId = Number(req.params.id);

      const products = await productService.getByCategory(categoryId);

      res.json({
        success: true,
        data: products
      });

    } catch (err) {
      next(err);
    }
  },
  

  async getCategoriesWithProducts(req, res, next) {
      try {
        const data = await productService.getCategoriesWithProducts();

        res.json({
          success: true,
          data
        });
      } catch (err) {
        next(err);
      }
    }


};

module.exports = productController;