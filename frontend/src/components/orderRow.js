import { formatCurrency } from '../utils.js';

export function orderRow(order) {
  const total = order.items?.reduce((sum, item) => sum + item.price * item.quantity, 0) || 0;
  return `
    <tr>
      <td>${order.id}</td>
      <td>${order.userId || 'Khách'}</td>
      <td>${order.items?.length || 0}</td>
      <td>${formatCurrency(total)}</td>
      <td>${order.status || 'Chờ xử lý'}</td>
      <td>${new Date(order.createdAt || Date.now()).toLocaleDateString('vi-VN')}</td>
    </tr>
  `;
}
