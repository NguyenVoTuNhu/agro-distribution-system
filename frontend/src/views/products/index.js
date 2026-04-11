import state, { addToCart } from '../../state.js';
import { createProduct } from '../../api.js';
import { showAlert } from '../../utils.js';
import { productCard } from '../../components/productCard.js';
import { navigateTo } from '../../router.js';

const ProductsView = {
  async render() {
    return `
      <div class="row gy-4">
        <div class="col-lg-8">
          <div class="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-3 gap-3">
            <div>
              <h2 class="h4">Quản lý sản phẩm</h2>
              <p class="text-muted mb-0">Danh sách sản phẩm cho nhân viên quản lý sản phẩm.</p>
            </div>
            <div class="input-group w-100 w-md-auto">
              <input id="productSearch" type="search" class="form-control" placeholder="Tìm kiếm sản phẩm..." value="" />
              <button id="clearSearch" class="btn btn-outline-secondary" type="button">Xóa</button>
            </div>
            <button id="refreshProducts" class="btn btn-outline-success btn-sm">Làm mới</button>
          </div>
          <div class="row" id="productList">
            ${state.products.map((product) => productCard(product)).join('')}
          </div>
        </div>
        <div class="col-lg-4">
          <div class="card shadow-sm border-0 mb-4 p-4">
            <h5>Giỏ hàng hiện tại</h5>
            ${state.cart.length ? `<ul class="list-group list-group-flush mb-3">
              ${state.cart
                .map(
                  (item) => `
                    <li class="list-group-item d-flex justify-content-between align-items-center">
                      <span>${item.name} x${item.quantity}</span>
                      <strong>${item.quantity * item.price}đ</strong>
                    </li>
                  `
                )
                .join('')}
            </ul>` : '<p class="text-muted">Giỏ hàng trống. Thêm sản phẩm để tiếp tục.</p>'}
            <a class="btn btn-success w-100" href="#/orders">Thanh toán</a>
          </div>

          <div class="card shadow-sm border-0 p-4">
            <h5>Thêm sản phẩm mới</h5>
            <form id="createProductForm">
              <div class="mb-3">
                <label class="form-label">Tên sản phẩm</label>
                <input id="productName" class="form-control" required />
              </div>
              <div class="mb-3">
                <label class="form-label">Danh mục</label>
                <input id="productCategory" class="form-control" required />
              </div>
              <div class="mb-3">
                <label class="form-label">Giá (VND)</label>
                <input id="productPrice" type="number" class="form-control" required />
              </div>
              <div class="mb-3">
                <label class="form-label">Tình trạng</label>
                <select id="productStatus" class="form-select" required>
                  <option value="Còn hàng">Còn hàng</option>
                  <option value="Ít hàng">Ít hàng</option>
                  <option value="Hết hàng">Hết hàng</option>
                </select>
              </div>
              <button class="btn btn-outline-success w-100" type="submit">Tạo sản phẩm</button>
            </form>
          </div>
        </div>
      </div>
    `;
  },

  afterRender() {
    const productListEl = document.getElementById('productList');
    const searchInput = document.getElementById('productSearch');
    const clearSearch = document.getElementById('clearSearch');

    const renderProducts = (searchTerm = '') => {
      const filteredProducts = state.products.filter((product) => {
        const value = `${product.name} ${product.category} ${product.status}`.toLowerCase();
        return value.includes(searchTerm.toLowerCase());
      });
      productListEl.innerHTML = filteredProducts.map((product) => productCard(product)).join('');
      attachCartButtons();
    };

    const attachCartButtons = () => {
      document.querySelectorAll('.add-to-cart').forEach((button) => {
        button.addEventListener('click', () => {
          const productId = Number(button.dataset.productId);
          const product = state.products.find((item) => item.id === productId);
          if (!product) {
            showAlert('Sản phẩm không tồn tại', 'danger');
            return;
          }
          addToCart(product);
          showAlert(`Đã thêm ${product.name} vào giỏ hàng`, 'success');
        });
      });
    };

    renderProducts();

    searchInput?.addEventListener('input', () => {
      renderProducts(searchInput.value.trim());
    });

    clearSearch?.addEventListener('click', () => {
      if (searchInput) {
        searchInput.value = '';
        renderProducts();
      }
    });

    document.getElementById('createProductForm')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      try {
        const productPayload = {
          name: document.getElementById('productName').value.trim(),
          category: document.getElementById('productCategory').value.trim(),
          price: Number(document.getElementById('productPrice').value),
          status: document.getElementById('productStatus').value,
          description: `Sản phẩm ${document.getElementById('productName').value.trim()} chất lượng.`,
        };
        const createdProduct = await createProduct(productPayload);
        state.products.push(createdProduct);
        showAlert('Sản phẩm mới đã được tạo', 'success');
        navigateTo('#/products');
      } catch (error) {
        showAlert(error.message, 'danger');
      }
    });

    document.getElementById('refreshProducts')?.addEventListener('click', () => {
      navigateTo('#/products');
    });
  },
};

export default ProductsView;
