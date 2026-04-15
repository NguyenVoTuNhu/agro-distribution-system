import renderProductPage from './views/products/pages/index.js';
import renderCategoryPage from './views/products/pages/category.js';
import ProductDetail from './views/products/detail.js';

export function initRouter() {
  window.addEventListener('hashchange', renderRoute);
  window.addEventListener('load', renderRoute);
}

export async function renderRoute() {
  const app = document.getElementById('app');
  if (!app) return;

  const path = window.location.hash.slice(1) || '/products';

  console.log('📍 Route:', path);

  // ================= HOME / PRODUCTS =================
  if (path === '/' || path === '/products') {
    renderProductPage();
    return;
  }

  // ================= CATEGORY PAGE =================
  const categoryMatch = path.match(/^\/category\/(\d+)$/);
  if (categoryMatch) {
    const categoryId = categoryMatch[1];
    renderCategoryPage(categoryId);
    return;
  }

  // ================= PRODUCT DETAIL =================
  const productMatch = path.match(/^\/products\/(\d+)$/);
  if (productMatch) {
    const productId = productMatch[1];
    app.innerHTML = await ProductDetail.render(productId);
    return;
  }

  // ================= 404 =================
  app.innerHTML = `
    <div class="container py-5">
      <h1>404</h1>
      <p>Trang không tồn tại.</p>
      <a href="#/products">Quay về sản phẩm</a>
    </div>
  `;
}