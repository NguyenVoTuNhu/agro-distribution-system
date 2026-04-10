import { Link } from 'react-router-dom';
import { Button } from '../../../components/common/Button';

const mockOrders = [
  { id: 1, code: 'OD001', status: 'Đang xử lý', total: 450000, date: '2026-04-09' },
  { id: 2, code: 'OD002', status: 'Đã giao', total: 780000, date: '2026-04-08' },
];

export default function OrderList() {
  return (
    <div>
      <h1>Đơn hàng</h1>
      <Button className="btn-secondary">Thêm vào giỏ hàng</Button>
      <table>
        <thead>
          <tr>
            <th>Mã</th>
            <th>Ngày</th>
            <th>Trạng thái</th>
            <th>Tổng</th>
            <th>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {mockOrders.map((order) => (
            <tr key={order.id}>
              <td>{order.code}</td>
              <td>{order.date}</td>
              <td>{order.status}</td>
              <td>{order.total.toLocaleString()} ₫</td>
              <td>
                <Link to={`/orders/${order.id}`}>Xem chi tiết</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
