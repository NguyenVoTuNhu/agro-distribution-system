import state from '../../../state.js';
import '../css/index.css';
import '../css/productSearch.css';

import { renderProductList, attachProductListActions } from '../services/productList.js';
import { filterProducts } from '../services/productSearch.js';
import { renderFooter } from '../src/components/footer.js';

export default function renderProductPage() {
  const app = document.getElementById('app');
  const products = state.products || [];

  // 🔥 giả lập dữ liệu
  const promotions = products.slice(0, 3); // khuyến mãi
  const lowStock = products.filter(p => p.quantity < 10); // sắp hết hàng

  // group theo category
  const categories = {};
  products.forEach(p => {
    const cat = p.category || 'Khác';
    if (!categories[cat]) categories[cat] = [];
    categories[cat].push(p);
  });

  app.innerHTML = `
    <div class="container">

      <!-- HEADER -->
      <div class="product-header">
        <div>
          <h1>Danh sách sản phẩm</h1>
          <p>${products.length} sản phẩm</p>
        </div>

        <input id="product-search" placeholder="🔍 Tìm kiếm..." />
      </div>

      <!-- 🔥 KHUYẾN MÃI -->
      <section>
        <h2>🔥 Các chương trình khuyến mãi</h2>
        <div class="product-list">
          ${renderProductList(promotions)}
        </div>
      </section>

      <!-- 📦 GỢI Ý NHẬP KHO -->
      <section>
        <h2>📦 Gợi ý sản phẩm nhập kho (sắp hết)</h2>
        <div class="product-list">
          ${renderProductList(lowStock)}
        </div>
      </section>

      <!-- 📂 DANH MỤC -->
      <section>
        <h2>📂 Sản phẩm theo danh mục</h2>
        ${Object.keys(categories).map(cat => `
          <div class="category-block">
            <h3>${cat}</h3>
            <div class="product-list">
              ${renderProductList(categories[cat])}
            </div>
          </div>
        `).join('')}
      </section>
      <div class="app">

        <main class="main-content">
          ${content}
        </main>

        ${renderFooter()}

      </div>
  `;

  // 🔍 SEARCH
  function update(keyword) {
    const filtered = filterProducts(products, keyword);

    document.getElementById('product-list').innerHTML =
      renderProductList(filtered);

    attachProductListActions(handleAction);
  }

  function handleAction(id) {
    console.log('👉 Click:', id);
  }

  document
    .getElementById('product-search')
    .addEventListener('input', e => update(e.target.value));

  attachProductListActions(handleAction);
}