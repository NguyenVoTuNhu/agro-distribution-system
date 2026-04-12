// router.js

import renderProductPage from './views/products/pages/index.js';
import ProductDetail from './views/products/detail.js';

const routes = {
  '/': renderHome,
  '/products': renderProductPage,
};

export function initRouter() {
  window.addEventListener('hashchange', renderRoute);
  window.addEventListener('load', renderRoute);
}

export async function renderRoute() {
  const app = document.getElementById('app');
  if (!app) return;

  const path = window.location.hash.slice(1) || '/products';
  console.log('📍 Route:', path);

  if (path === '/') {
    renderHome();
    return;
  }

  if (path === '/products') {
    renderProductPage();
    return;
  }

  const productDetailMatch = path.match(/^\/products\/(.+)$/);
  if (productDetailMatch) {
    const productId = productDetailMatch[1];
    app.innerHTML = await ProductDetail.render(productId);
    return;
  }

  app.innerHTML = `
    <div class="container py-5">
      <h1>404</h1>
      <p>Trang không tồn tại.</p>
      <a href="#/products" class="btn btn-primary">Quay về sản phẩm</a>
    </div>
  `;
}

/* fallback */
function renderHome() {
  document.getElementById('app').innerHTML = `
    <h1>Trang chủ</h1>
    <a href="#/products">Xem sản phẩm</a>
  `;
}