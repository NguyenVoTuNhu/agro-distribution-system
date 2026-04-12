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
        c.CategoryName,
        s.Name AS StatusName
      FROM Products p
      LEFT JOIN Category c ON p.CategoryID = c.CategoryID
      LEFT JOIN Product_status s ON p.StatusID = s.StatusID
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
  }
};

module.exports = productRepository;