import { getProductById } from '../../api.js';
import { formatCurrency, showAlert } from '../../utils.js';
import state, { addToCart } from '../../state.js';
import { navigateTo } from '../../router.js';

const ProductDetailView = {
  async render(params) {
    if (!params?.productId) {
      return `
        <div class="text-center py-5">
          <h2 class="h4">Sản phẩm không hợp lệ</h2>
          <p class="text-muted">Vui lòng chọn một sản phẩm hợp lệ.</p>
          <a class="btn btn-outline-success" href="#/products">Quay lại danh sách</a>
        </div>
      `;
    }

    try {
      const product = await getProductById(params.productId);

      return `
        <div class="row justify-content-center">
          <div class="col-lg-8">
            <div class="card shadow-sm border-0">
              <div class="card-body p-4">
                <div class="d-flex justify-content-between align-items-start mb-3 gap-3">
                  <div>
                    <h2 class="h4 mb-2">${product.name}</h2>
                    <div class="text-muted">Mã sản phẩm: ${product.id}</div>
                  </div>
                  <span class="badge ${product.status === 'Hết hàng' ? 'bg-danger' : product.status === 'Ít hàng' ? 'bg-warning text-dark' : 'bg-success'}">${product.status || 'Mới'}</span>
                </div>

                <div class="mb-4">
                  <span class="badge bg-primary me-2">${product.category || 'Danh mục chưa xác định'}</span>
                  <strong class="fs-4">${formatCurrency(product.price)}</strong>
                </div>

                <p class="text-muted mb-4">${product.description || 'Không có mô tả chi tiết cho sản phẩm này.'}</p>

                <div class="d-flex flex-column flex-md-row gap-2">
                  <button id="addToCartBtn" class="btn btn-success">Thêm vào giỏ hàng</button>
                  <a class="btn btn-outline-secondary" href="#/products">Trở về danh sách</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    } catch (error) {
      return `
        <div class="text-center py-5">
          <h2 class="h4">Không tìm thấy sản phẩm</h2>
          <p class="text-muted">${error.message}</p>
          <a class="btn btn-outline-success" href="#/products">Quay lại danh sách</a>
        </div>
      `;
    }
  },

  afterRender(params) {
    const addToCartBtn = document.getElementById('addToCartBtn');
    addToCartBtn?.addEventListener('click', async () => {
      try {
        const product = state.products.find((item) => item.id === params.productId);
        if (!product) {
          showAlert('Không tìm thấy sản phẩm trong hệ thống', 'danger');
          return;
        }
        addToCart(product);
        showAlert(`Đã thêm ${product.name} vào giỏ hàng`, 'success');
      } catch (error) {
        showAlert('Lỗi khi thêm vào giỏ hàng', 'danger');
      }
    });
  },
};

export default ProductDetailView;
