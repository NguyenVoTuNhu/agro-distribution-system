const productRepository = require('./product.repository');


const productService = {

  /* ================== GET ALL ================== */
  async findAll(params) {
    return productRepository.findAll(params);
  },

  /* ================== SEARCH ================== */
  async search(keyword) {
    if (!keyword?.trim()) {
      throw new Error('Từ khóa tìm kiếm không hợp lệ');
    }

    return productRepository.search(keyword.trim());
  },

  /* ================== GET BY ID ================== */
  async findById(id) {
    const productId = Number(id);

    if (!productId || isNaN(productId)) {
      throw new Error('ID sản phẩm không hợp lệ');
    }

    return productRepository.findById(productId);
  },

  /* ================== CREATE ================== */
    generateSlug(productName) {

        return productName
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-');
    },

    generateSKU(categoryId, productId) {

        const categoryCode = String(categoryId).padStart(3, '0');

        const productCode = String(productId).padStart(6, '0');

        return `SP-${categoryCode}-${productCode}`;
    },


    async createProduct(productData) {

        // GENERATE SLUG
        const slug = this.generateSlug(productData.ProductName);

        // CHECK SLUG
        const existingSlug = await productRepository.findBySlug(slug);

        if (existingSlug) {
            throw new Error('Slug sản phẩm đã tồn tại');
        }

        const newProduct = {
            ProductName: productData.ProductName,
            Slug: slug,
            Price: productData.Price,
            Brand: productData.Brand || null,
            Description: productData.Description || null,
            TechnicalContent: productData.TechnicalContent || null,
            UsageInstructions: productData.UsageInstructions || null,
            CategoryID: productData.CategoryID,
            StatusID:2,
            UnitID: productData.UnitID,
        };

        // INSERT PRODUCT
        const result = await productRepository.createProduct(newProduct);

        const productId = result.insertId;

        // GENERATE SKU
        const sku = this.generateSKU(
            productData.CategoryID,
            productId
        );

        // UPDATE SKU
        await productRepository.updateSKU(productId, sku);

        return {
            ProductID: productId,
            SKU: sku,
            ...newProduct
        };
    },

  /* ================== BY CATEGORY ================== */
async getByCategory(categoryId) {
  const id = Number(categoryId);

  if (Number.isNaN(id)) {
    throw new Error('Category ID không hợp lệ');
  }

  return productRepository.findByCategoryId(id);
},

  /* ================== CATEGORY + PRODUCTS ================== */
  async getCategoriesWithProducts() {
    return productRepository.getCategoriesWithProducts();
  },
  /* ================== EXTRACT CATEGORIES FROM PRODUCTS ================== */
async getCategoriesFromProducts() {

    const products = await productRepository.findAll();

    const map = new Map();

    products.forEach(p => {
        if (p.category) {
            map.set(p.category.id, p.category);
        }
    });

    return Array.from(map.values());
},




  async updateQuantity(productId, quantity) {

    await inventoryRepository.updateQuantity(
      productId,
      quantity
    );

    /* AUTO SYNC STATUS */
    await productRepository.syncStatusByInventory(
      productId
    );
  },

    /* =========================================================
       GET CATEGORIES
    ========================================================= */

      async getCategories() {

        const rows =
            await productRepository.getCategories();

        return rows.map(row => ({
            id: row.CategoryID,
            name: row.CategoryName
        }));
    },

    /* =========================================================
       GET UNITS
    ========================================================= */
    async getUnits() {

        const rows =
            await productRepository.getUnits();

        return rows.map(row => ({
            id: row.PUnitID,
            name: row.Name
        }));
    },
    /* ================== DELETE (SOFT DELETE) ================== */
    async deleteProduct(productId) {
      const id = Number(productId);

      if (!id || Number.isNaN(id)) {
        throw new Error('ID sản phẩm không hợp lệ');
      }

      // cập nhật trạng thái isActive = 0
      const result = await productRepository.updateIsActive(id, 0);

      if (!result || result.affectedRows === 0) {
        throw new Error('Không tìm thấy sản phẩm để xóa');
      }

      return {
        success: true,
        message: 'Xóa sản phẩm thành công (soft delete)',
        productId: id
      };
    },
};

module.exports = productService;