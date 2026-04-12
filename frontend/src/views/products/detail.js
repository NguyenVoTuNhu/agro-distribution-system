import { getProductById } from '../../api.js';

const ProductDetail = {
  async render(id) {
    try {
      const product = await getProductById(id);
      const priceLabel = product?.price != null
        ? `${Number(product.price).toLocaleString()} đ`
        : 'Liên hệ';

      return `
        <div class="container py-4">
          <div class="mb-4">
            <h1 class="h3 mb-2">${product.name || 'Sản phẩm'}</h1>
            <p class="text-muted mb-0">Danh mục: ${product.category || 'Chưa có danh mục'}</p>
          </div>

          <div class="card shadow-sm mb-4">
            <div class="card-body">
              <div class="row g-4">
                <div class="col-12 col-md-6">
                  <div class="border rounded p-4 h-100 bg-light">
                    <p class="mb-2"><strong>Giá:</strong> ${priceLabel}</p>
                    <p class="mb-2"><strong>Số lượng:</strong> ${product.quantity ?? 'Chưa rõ'}</p>
                    <p class="mb-2"><strong>Trạng thái:</strong> ${product.status || 'Chưa cập nhật'}</p>
                    <p class="mb-2"><strong>SKU:</strong> ${product.sku || '-'}</p>
                  </div>
                </div>
                <div class="col-12 col-md-6">
                  <div class="p-4 border rounded h-100">
                    <h5 class="mb-3">Mô tả</h5>
                    <p class="mb-0">${product.description || 'Không có mô tả cho sản phẩm này.'}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <button onclick="history.back()" class="btn btn-secondary me-2">Quay lại</button>
          <button onclick="location.hash='#/products'" class="btn btn-primary">Về danh sách</button>
        </div>
      `;
    } catch (err) {
      return `
        <div class="container py-4">
          <div class="alert alert-danger">Lỗi khi tải thông tin sản phẩm. Vui lòng thử lại.</div>
          <button onclick="location.hash='#/products'" class="btn btn-primary">Về danh sách</button>
        </div>
      `;
    }
  }
};

export default ProductDetail;