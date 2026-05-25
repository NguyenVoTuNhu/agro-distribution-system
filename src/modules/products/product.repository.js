const { pool } = require('../../config/database');
const productModel = require('./product.model');

/* ================== COMMON SELECT ================== */
const PRODUCT_SELECT = `
  SELECT 
    p.ProductID,
    p.ProductName,
    p.SKU,
    p.Slug,
    p.Description,
    p.Price,
    p.Brand,
    p.OriginCountry,
    p.Weight,
    p.IsActive,
    p.TechnicalContent,
    p.UsageInstructions,
    p.CreatedAt,
    p.UpdatedAt,

    inv.Quantity,
    inv.AvailableQuantity,
    inv.AllocatedQuantity,
    inv.MinStockLevel,
    inv.LocationRack,
    inv.ExpiryDate,
    inv.BatchNumber,

    p.CategoryID,
    c.CategoryName,

    p.StatusID,
    s.Name AS StatusName,

    p.UnitID,
    u.Name AS UnitName,

    p.ImageID,
    i.URL AS ImageURL

    FROM products p

    LEFT JOIN category c
      ON p.CategoryID = c.CategoryID

    LEFT JOIN product_status s
      ON p.StatusID = s.StatusID

    LEFT JOIN product_unit u
      ON p.UnitID = u.PUnitID

    LEFT JOIN product_image i
      ON p.ImageID = i.ImageID

    LEFT JOIN (
      SELECT 
        ProductID,
        SUM(Quantity) AS Quantity,
        SUM(AvailableQuantity) AS AvailableQuantity,
        SUM(AllocatedQuantity) AS AllocatedQuantity,
        MIN(MinStockLevel) AS MinStockLevel,
        GROUP_CONCAT(DISTINCT LocationRack) AS LocationRack,
        GROUP_CONCAT(DISTINCT ExpiryDate) AS ExpiryDate,
        GROUP_CONCAT(DISTINCT BatchNumber) AS BatchNumber
      FROM inventory
      GROUP BY ProductID
    ) inv ON p.ProductID = inv.ProductID

`;

/* ================== REPOSITORY ================== */
const productRepository = {

  /* ================== GET ALL ================== */
  async findAll() {

    const [rows] = await pool.execute(`
      ${PRODUCT_SELECT}
      WHERE p.IsActive = 1
    `);

    return rows.map(productModel.toResponse);
  },
  /* ================== GET BY ID ================== */
  // async findById(id) {

  //   const [rows] = await pool.execute(
  //     `${PRODUCT_SELECT} WHERE p.ProductID = ?`,
  //     [id]
  //   );

  //   return rows.length
  //     ? productModel.toResponse(rows[0])
  //     : null;
  // },

  async findById(id) {
    const [rows] = await pool.execute(`
      ${PRODUCT_SELECT}
      WHERE p.IsActive = 1
      AND p.ProductID = ?
    `, [id]);

    return rows.length
      ? productModel.toResponse(rows[0])
      : null;
  },

  /* ================== FIND BY SLUG ================== */
  async findBySlug(slug) {

    const sql = `
      SELECT *
      FROM products
      WHERE Slug = ?
      LIMIT 1
    `;

    const [rows] = await pool.execute(sql, [slug]);

    return rows[0];
  },

/* ================== CREATE PRODUCT ================== */
async createProduct(productData) {

  const sql = `
    INSERT INTO products (
      ProductName,
      Slug,
      Price,
      Brand,
      Description,
      TechnicalContent,
      UsageInstructions,
      CategoryID,
      StatusID,
      UnitID
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const values = [
    productData.ProductName,
    productData.Slug,
    productData.Price,
    productData.Brand,
    productData.Description,
    productData.TechnicalContent,
    productData.UsageInstructions,
    productData.CategoryID,
    productData.StatusID,
    productData.UnitID
  ];

  const [result] = await pool.execute(sql, values);

  return result;
},

  /* ================== UPDATE SKU ================== */
  async updateSKU(productId, sku) {

    const sql = `
      UPDATE products
      SET SKU = ?
      WHERE ProductID = ?
    `;

    await pool.execute(sql, [sku, productId]);
  },

  // /* ================== BY CATEGORY ================== */
  //   async findById(id) {

  //     const [rows] = await pool.execute(`
  //       ${PRODUCT_SELECT}
  //       WHERE p.IsActive = 1
  //       AND p.ProductID = ?
  //     `, [id]);

  //     return rows.length
  //       ? productModel.toResponse(rows[0])
  //       : null;
  //   },

  /* ================== CATEGORY + PRODUCTS ================== */
  async getCategoriesWithProducts() {

    const [categories] = await pool.execute(`
      SELECT 
        CategoryID AS id,
        CategoryName AS name
      FROM category
    `);

    const [products] = await pool.execute(PRODUCT_SELECT);

    const formattedProducts = products.map(productModel.toResponse);

    const map = {};

    for (const product of formattedProducts) {

      const categoryId = product.category.id;

      if (!map[categoryId]) {
        map[categoryId] = [];
      }

      map[categoryId].push(product);
    }

    return categories.map(category => ({
      id: category.id,
      name: category.name,
      products: map[category.id] || []
    }));
  },

  /* ================= SYNC STATUS ================= */
// Tự động update status khi mà số lượng về 0
/* ================= AUTO SYNC STATUS ================= */
  async syncStatusByInventory(productId) {

    const sql = `
      UPDATE products p
      JOIN inventory i
        ON p.ProductID = i.ProductID

      SET p.StatusID = CASE

        /* CÒN HÀNG */
        WHEN i.AvailableQuantity > 0 THEN 1

        /* HẾT HÀNG */
        ELSE 2

      END

      WHERE p.ProductID = ?
    `;

    await pool.execute(sql, [productId]);
  },

  /* =========================================================
       GET CATEGORIES
    ========================================================= */
    async getCategories() {

        const [rows] = await pool.query(`
            SELECT
                CategoryID,
                CategoryName
            FROM category
            ORDER BY CategoryName ASC
        `);

        return rows;
    },

    /* =========================================================
       GET UNITS
    ========================================================= */
    async getUnits() {

        const [rows] = await pool.query(`
            SELECT
                PUnitID,
                Name
            FROM product_unit
            ORDER BY Name ASC
        `);

        return rows;
    },
/* ================== DELETE (SOFT DELETE) ================== */
  async updateIsActive(productId, isActive) {
  return pool.query(
    `UPDATE products
     SET isActive = ?
     WHERE ProductID = ?`,
    [isActive, productId]
  );
}
};

module.exports = productRepository;