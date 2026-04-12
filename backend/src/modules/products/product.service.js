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

  // 🔥 DASHBOARD (CÁI BẠN CẦN)
  async getDashboard() {
    const products = await productRepository.findAll();

    // 🔥 khuyến mãi (tạm: lấy 3 sp đầu)
    const promotions = products.slice(0, 3);

    // 📦 sắp hết hàng
    const lowStock = products.filter(p => p.quantity < 10);

    // 📂 group theo category
    const categories = {};
    products.forEach(p => {
      const cat = p.category || 'Khác';
      if (!categories[cat]) categories[cat] = [];
      categories[cat].push(p);
    });

    return {
      promotions,
      lowStock,
      categories,
      total: products.length
    };
  }
};

module.exports = productService;