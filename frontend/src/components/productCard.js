import { formatCurrency } from '../utils.js';

export function productCard(product) {
  return `
    <div class="col-md-6 col-xl-4 mb-4">
      <div class="card h-100 shadow-sm border-0">
        <div class="card-body d-flex flex-column">
          <div class="d-flex justify-content-between mb-3">
            <span class="badge bg-success">${product.category || 'Danh mục'}</span>
            <span class="badge ${product.status === 'Ít hàng' ? 'bg-warning text-dark' : product.status === 'Hết hàng' ? 'bg-danger' : 'bg-success'}">${product.status || 'Mới'}</span>
          </div>
          <h5 class="card-title">${product.name}</h5>
          <p class="card-text text-muted">${product.description || 'Sản phẩm nông sản chất lượng cao.'}</p>
          <div class="mt-auto d-flex flex-column gap-2 pt-3 border-top">
            <div class="d-flex justify-content-between align-items-center">
              <strong>${formatCurrency(product.price)}</strong>
              <button class="btn btn-sm btn-success add-to-cart" data-product-id="${product.id}">Thêm giỏ</button>
            </div>
            <a href="#/products/${product.id}" class="btn btn-sm btn-outline-secondary w-100">Xem chi tiết</a>
          </div>
        </div>
      </div>
    </div>
  `;
}
