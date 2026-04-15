require('dotenv').config();
const mysql = require('mysql2/promise');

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

// retry connect
const connectDB = async () => {
  let retries = 10;

  while (retries) {
    try {
      const connection = await pool.getConnection();
      console.log('✅ Connected to MySQL database');
      connection.release();
      return;
    } catch (error) {
      console.log('⏳ Waiting for DB...', error.code);
      retries--;
      await new Promise(res => setTimeout(res, 5000));
    }
  }

  console.error('❌ Cannot connect to DB');
  process.exit(1);
};

module.exports = {
  pool,
  connectDB,
};