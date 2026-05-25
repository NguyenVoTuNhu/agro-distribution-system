const { pool: db } = require('../../config/database');

class ImportRequestRepository {
  async create(data) {
    const connection = await db.getConnection();
    await connection.beginTransaction(); // Dùng Transaction để đảm bảo an toàn dữ liệu

    try {
      // 1. Lưu vào bảng import_requests
      const [requestResult] = await connection.execute(
        `INSERT INTO import_requests (request_code, created_by, description) VALUES (?, ?, ?)`,
        [data.request_code, data.created_by, data.description]
      );

      const requestId = requestResult.insertId;

      // 2. Lưu danh sách sản phẩm vào bảng import_request_details
      const detailValues = data.items.map(item => [
        requestId,
        item.product_id,
        item.warehouse_id,
        item.expected_quantity
      ]);

      await connection.query(
        `INSERT INTO import_request_details (import_request_id, product_id, warehouse_id, expected_quantity) VALUES ?`,
        [detailValues]
      );

      await connection.commit();
      return requestId;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  async approve(requestId, adminId) {
    return await db.execute(
      `UPDATE import_requests SET status = 'APPROVED', approved_by = ? WHERE id = ?`,
      [adminId, requestId]
    );
  }
}

module.exports = new ImportRequestRepository();