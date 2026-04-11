import state from '../../state.js';
import { formatCurrency } from '../../utils.js';

const HomeView = {
  async render() {
    const productCount = state.products.length;
    const inventoryCount = state.inventory.length;
    const orderCount = state.orders.length;
    const revenue = state.orders.reduce((sum, order) => {
      const total = order.items?.reduce((sub, item) => sub + item.price * item.quantity, 0) || 0;
      return sum + total;
    }, 0);

    return `
      <section class="py-4">
        <div class="d-flex flex-column flex-md-row justify-content-between align-items-start gap-3 mb-4">
          <div>
            <h1 class="display-6">Xin chào ${state.user?.name || 'Khách'}</h1>
            <p class="text-muted">Bảng điều khiển hệ thống phân phối nông sản.</p>
          </div>
          <div class="d-flex gap-2 flex-wrap">
            <a class="btn btn-success" href="#/products">Xem sản phẩm</a>
            <a class="btn btn-outline-success" href="#/orders">Quản lý đơn hàng</a>
          </div>
        </div>

        <div class="row g-4 mb-5">
          <div class="col-md-3">
            <div class="card shadow-sm border-0 p-4">
              <h6>Kho sản phẩm</h6>
              <p class="display-6 mb-0">${productCount}</p>
            </div>
          </div>
          <div class="col-md-3">
            <div class="card shadow-sm border-0 p-4">
              <h6>Đơn hàng</h6>
              <p class="display-6 mb-0">${orderCount}</p>
            </div>
          </div>
          <div class="col-md-3">
            <div class="card shadow-sm border-0 p-4">
              <h6>Tồn kho</h6>
              <p class="display-6 mb-0">${inventoryCount}</p>
            </div>
          </div>
          <div class="col-md-3">
            <div class="card shadow-sm border-0 p-4">
              <h6>Doanh thu ước tính</h6>
              <p class="display-6 mb-0">${formatCurrency(revenue)}</p>
            </div>
          </div>
        </div>

        <div class="row gy-4">
          ${state.products.slice(0, 3).map((product) => `
            <div class="col-md-4">
              <div class="card h-100 shadow-sm border-0">
                <div class="card-body d-flex flex-column">
                  <span class="badge bg-success mb-3">${product.category}</span>
                  <h5 class="card-title">${product.name}</h5>
                  <p class="text-muted mb-3">${product.description || 'Mô tả sản phẩm được hiển thị tại đây.'}</p>
                  <div class="mt-auto d-flex justify-content-between align-items-center">
                    <strong>${formatCurrency(product.price)}</strong>
                    <span class="badge ${product.status === 'Hết hàng' ? 'bg-danger' : product.status === 'Ít hàng' ? 'bg-warning text-dark' : 'bg-success'}">${product.status}</span>
                  </div>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </section>
    `;
  },
};

export default HomeView;
