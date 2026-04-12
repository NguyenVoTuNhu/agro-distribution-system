require('dotenv').config();
const mysql = require('mysql2/promise');

// Tạo connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'db',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'example',
  database: process.env.DB_NAME || 'agro_db',
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Hàm kiểm tra kết nối DB
const connectDB = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Connected to MySQL database');
    connection.release();
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    process.exit(1); // dừng app nếu lỗi DB
  }
};

module.exports = {
  pool,
  connectDB,
};