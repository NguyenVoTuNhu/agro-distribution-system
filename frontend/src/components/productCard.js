export function productCard(product) {
  const priceLabel = product.price != null
    ? `${Number(product.price).toLocaleString()} đ`
    : 'Liên hệ';
  const status = product.status ? product.status : 'Chưa cập nhật';
  const category = product.category ? product.category : 'Không có danh mục';
  const description = product.description
    ? product.description.length > 120
      ? `${product.description.slice(0, 120)}...`
      : product.description
    : 'Không có mô tả.';

  return `
    <div class="col-12 col-md-6 col-lg-4 mb-4">
      <div class="card h-100 shadow-sm product-card">
        <div class="card-body d-flex flex-column">
          <div class="mb-3">
            <div class="d-flex align-items-center justify-content-between mb-2">
              <h5 class="card-title mb-0">${product.name || 'Sản phẩm'}</h5>
              <span class="badge bg-secondary text-uppercase small">${category}</span>
            </div>
            <p class="text-muted small mb-2">${description}</p>
          </div>

          <div class="mt-auto">
            <div class="d-flex align-items-center justify-content-between mb-3">
              <span class="fw-bold text-success">${priceLabel}</span>
              <span class="badge bg-info text-dark">${status}</span>
            </div>

            <div class="d-flex gap-2">
              <button class="btn btn-sm btn-outline-primary view-detail flex-grow-1" data-id="${product.id}">
                Xem chi tiết
              </button>
              <button class="btn btn-sm btn-success add-to-cart" data-id="${product.id}">
                Thêm giỏ
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}