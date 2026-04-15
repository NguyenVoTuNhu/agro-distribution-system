const productRepository = require('./product.repository');

const productService = {
  async findAll() {
    return productRepository.findAll();
  },

  async findById(id) {
    if (!id) {
      throw new Error('Thiếu ID sản phẩm');
    }
    return productRepository.findById(id);
  },

  async create(payload) {
    const { name, price } = payload;

    if (!name) throw new Error('Tên sản phẩm không được bỏ trống');
    if (!price || price < 0) throw new Error('Giá không hợp lệ');

    return productRepository.create(payload);
  },
    /* ================== GET BY CATEGORY ================== */
  async getByCategory(categoryId) {
    if (!categoryId || isNaN(categoryId)) {
      throw new Error('Category ID không hợp lệ');
    }

    return await productRepository.findByCategoryId(categoryId);
  },

  /* ================== GET GROUP BY CATEGORY ================== */
  async getAllGroupByCategory() {
    return await productRepository.findAllGroupByCategory();
  },

  async getCategoriesWithProducts() {
    return await productRepository.getCategoriesWithProducts();
  }
}

module.exports = productService;