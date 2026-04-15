  const { pool } = require('../../config/database');
  const productModel = require('./product.model');

  const productRepository = {
    /* ================== GET ALL ================== */
    async findAll() {
      const [rows] = await pool.execute(`
        SELECT 
          p.ProductID,
          p.ProductName,
          p.Description,
          p.Price,
          p.Quantity,
          p.CategoryID,
          c.CategoryName,
          s.Name AS StatusName,
          i.URL AS Image
        FROM Products p
        LEFT JOIN Category c ON p.CategoryID = c.CategoryID
        LEFT JOIN Product_status s ON p.StatusID = s.StatusID
        LEFT JOIN Product_image i ON p.ImageID = i.ImageID
      `);

      return rows.map(productModel.toResponse);
    },

    /* ================== GET BY ID ================== */
    async findById(id) {
      const [rows] = await pool.execute(`
        SELECT 
          p.ProductID,
          p.ProductName,
          p.Description,
          p.Price,
          p.Quantity,
          c.CategoryName,
          s.Name AS StatusName
        FROM Products p
        LEFT JOIN Category c ON p.CategoryID = c.CategoryID
        LEFT JOIN Product_status s ON p.StatusID = s.StatusID
        WHERE p.ProductID = ?
      `, [id]);

      return rows[0] ? productModel.toResponse(rows[0]) : null;
    },

    /* ================== CREATE ================== */
    async create(payload) {
      const data = productModel.toDatabase(payload);

      const [result] = await pool.execute(`
        INSERT INTO Products 
        (ProductName, Description, Price, Quantity, CategoryID, StatusID, UnitID)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [
        data.ProductName,
        data.Description,
        data.Price,
        data.Quantity,
        data.CategoryID,
        data.StatusID,
        data.UnitID
      ]);

      return {
        id: result.insertId,
        ...payload
      };
    },
    /* ================== GET BY CATEGORY ================== */
    async findByCategoryId(categoryId) {
      const [rows] = await pool.execute(`
        SELECT 
          p.ProductID,
          p.ProductName,
          p.Description,
          p.Price,
          p.Quantity,
          p.CategoryID,
          c.CategoryName,
          s.Name AS StatusName,
          i.URL AS Image
        FROM Products p
        LEFT JOIN Category c ON p.CategoryID = c.CategoryID
        LEFT JOIN Product_status s ON p.StatusID = s.StatusID
        LEFT JOIN Product_image i ON p.ImageID = i.ImageID
        WHERE p.CategoryID = ?
      `, [categoryId]);

      return rows.map(productModel.toResponse);
    },
    async getCategoriesWithProducts() {
      const [categories] = await pool.execute(`
        SELECT 
          CategoryID AS id,
          CategoryName AS name
        FROM Category
      `);

      const [products] = await pool.execute(`
        SELECT 
          p.ProductID AS id,
          p.ProductName AS name,
          p.Description AS description,
          p.Price AS price,
          p.Quantity AS quantity,
          p.CategoryID AS categoryId,
          c.CategoryName AS category,
          s.Name AS status,
          i.URL AS image
        FROM Products p
        LEFT JOIN Category c ON p.CategoryID = c.CategoryID
        LEFT JOIN Product_status s ON p.StatusID = s.StatusID
        LEFT JOIN Product_image i ON p.ImageID = i.ImageID
      `);

      // optimize O(n)
      const map = {};

      products.forEach(p => {
        if (!map[p.categoryId]) map[p.categoryId] = [];
        map[p.categoryId].push(p);
      });

      return categories.map(cat => ({
        id: cat.id,
        name: cat.name,
        products: map[cat.id] || []
      }));
    }
};

  module.exports = productRepository;