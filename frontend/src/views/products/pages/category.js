import renderHeader from '../components/header.js';
import renderFooter from '../components/footer.js';
import renderProductCard from '../components/productCard.js';

import { getProductsByCategory } from '../services/productService.js';

export default function renderCategoryPage() {
  const app = document.getElementById('app');

  app.innerHTML = `
    <div class="product-page">

      <div id="header-slot"></div>

      <main class="product-container">

        <h2 id="category-title">Danh mục sản phẩm</h2>

        <div id="product-container" class="grid"></div>

      </main>

      <div id="footer-slot"></div>

    </div>
  `;

  renderHeader(document.getElementById('header-slot'));
  renderFooter(document.getElementById('footer-slot'));

  loadCategoryProducts();
}

async function loadCategoryProducts() {
  const container = document.getElementById('product-container');

  const categoryId = location.hash.split('/')[2];

  try {
    const res = await getProductsByCategory(categoryId);
    const products = res.data || [];

    container.innerHTML = products.length
      ? products.map(renderProductCard).join('')
      : `<p>Không có sản phẩm</p>`;

  } catch (err) {
    console.error(err);
    container.innerHTML = `<p>Lỗi load sản phẩm</p>`;
  }
}