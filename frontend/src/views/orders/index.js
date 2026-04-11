import state, { clearCart } from '../../state.js';
import { createOrder } from '../../api.js';
import { showAlert, formatCurrency } from '../../utils.js';
import { orderRow } from '../../components/orderRow.js';
import { navigateTo } from '../../router.js';

const OrdersView = {
  async render() {
    const cartTotal = state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return `
      <div class="row gy-4">
        <div class="col-lg-6">
          <div class="card shadow-sm border-0 p-4">
            <h4 class="mb-3">Giỏ hàng của bạn</h4>
            ${state.cart.length ? `
              <ul class="list-group list-group-flush mb-3">
                ${state.cart
                  .map(
                    (item) => `
                      <li class="list-group-item d-flex justify-content-between align-items-center">
                        <span>${item.name} x${item.quantity}</span>
                        <strong>${formatCurrency(item.price * item.quantity)}</strong>
                      </li>
                    `
                  )
                  .join('')}
              </ul>
              <div class="mb-3 text-end">
                <strong>Tổng: ${formatCurrency(cartTotal)}</strong>
              </div>
              <button class="btn btn-success w-100" id="checkoutBtn">Tạo đơn hàng</button>
            ` : '<p class="text-muted">Bạn chưa có sản phẩm trong giỏ hàng.</p>'}
          </div>
        </div>

        <div class="col-lg-6">
          <div class="card shadow-sm border-0 p-4">
            <h4 class="mb-3">Đơn hàng đã tạo</h4>
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead class="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Khách hàng</th>
                    <th>Sản phẩm</th>
                    <th>Tổng tiền</th>
                    <th>Trạng thái</th>
                    <th>Ngày</th>
                  </tr>
                </thead>
                <tbody>
                  ${state.orders.length ? state.orders.map(orderRow).join('') : '<tr><td colspan="6" class="text-center text-muted">Chưa có đơn hàng nào.</td></tr>'}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  async afterRender() {
    document.getElementById('checkoutBtn')?.addEventListener('click', async () => {
      if (!state.user) {
        showAlert('Bạn cần đăng nhập trước khi tạo đơn hàng.', 'warning');
        navigateTo('#/login');
        return;
      }

      if (!state.cart.length) {
        showAlert('Giỏ hàng trống.', 'warning');
        return;
      }

      try {
        const payload = {
          userId: state.user.id,
          items: state.cart,
          status: 'Pending',
          createdAt: new Date().toISOString(),
        };
        const createdOrder = await createOrder(payload);
        state.orders.push(createdOrder);
        clearCart();
        showAlert('Đơn hàng đã được tạo thành công', 'success');
        navigateTo('#/orders');
      } catch (error) {
        showAlert(error.message, 'danger');
      }
    });
  },
};

export default OrdersView;
