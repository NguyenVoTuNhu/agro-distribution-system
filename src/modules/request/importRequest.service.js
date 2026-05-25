const ImportRequestRepo = require('./importRequest.controller');

class ImportRequestService {
  async receiveGoods(requestId, productId, receivedQty, faultyQty, note) {
    // 1. Cập nhật số lượng thực nhận vào bảng Details
    // Logic: Cộng dồn received_quantity cũ + receivedQty mới
    await db.execute(
      `UPDATE import_request_details 
       SET received_quantity = received_quantity + ?, 
           faulty_quantity = ?, 
           note = ?
       WHERE import_request_id = ? AND product_id = ?`,
      [receivedQty, faultyQty, note, requestId, productId]
    );

    // 2. Kiểm tra xem đã đủ hàng chưa để đóng phiếu
    const [details] = await db.execute(
      `SELECT expected_quantity, received_quantity FROM import_request_details WHERE import_request_id = ?`,
      [requestId]
    );

    const isFull = details.every(item => item.received_quantity >= item.expected_quantity);
    
    if (isFull) {
      await db.execute(`UPDATE import_requests SET status = 'COMPLETED' WHERE id = ?`, [requestId]);
    } else {
      await db.execute(`UPDATE import_requests SET status = 'PARTIAL' WHERE id = ?`, [requestId]);
    }
  }
}