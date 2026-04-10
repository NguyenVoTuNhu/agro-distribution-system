import { Link } from 'react-router-dom';

const historyData = [
  { id: 11, code: 'OD011', status: 'Đã hoàn thành', total: 520000, date: '2026-04-01' },
  { id: 10, code: 'OD010', status: 'Đã hủy', total: 320000, date: '2026-03-29' },
];

export default function OrderHistory() {
  return (
    <div>
      <h1>Lịch sử đơn hàng</h1>
      <table>
        <thead>
          <tr>
            <th>Mã</th>
            <th>Ngày</th>
            <th>Trạng thái</th>
            <th>Tổng</th>
            <th>Chi tiết</th>
          </tr>
        </thead>
        <tbody>
          {historyData.map((order) => (
            <tr key={order.id}>
              <td>{order.code}</td>
              <td>{order.date}</td>
              <td>{order.status}</td>
              <td>{order.total.toLocaleString()} ₫</td>
              <td>
                <Link to={`/orders/${order.id}`}>Xem</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
