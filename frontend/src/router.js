import state from './state.js';
import Navbar from './components/navbar.js';
import Footer from './components/footer.js';
import DashboardView from './views/dashboard/index.js';
import { LoginView, RegisterView, ForgotPasswordView } from './views/auth/index.js';
import ProductsView from './views/products/index.js';
import ProductDetailView from './views/products/detail.js';
import OrdersView from './views/orders/index.js';
import InventoryView from './views/inventory/index.js';
import NotFoundView from './views/notFound.js';

const routes = {
  '#/': DashboardView,
  '#/login': LoginView,
  '#/register': RegisterView,
  '#/forgot-password': ForgotPasswordView,
  '#/products': ProductsView,
  '#/orders': OrdersView,
  '#/inventory': InventoryView,
};

const root = document.getElementById('app');

export async function renderRoute() {
  const hash = window.location.hash || '#/';
  let View = routes[hash];
  const productDetailMatch = hash.match(/^#\/products\/(\d+)$/);
  const params = {};

  if (!View && productDetailMatch) {
    View = ProductDetailView;
    params.productId = Number(productDetailMatch[1]);
  }

  if (!View) {
    View = NotFoundView;
  }

  state.currentRoute = hash;

  root.innerHTML = `
    ${Navbar.render()}
    <main class="container py-4">${await View.render(params)}</main>
    ${Footer.render()}
  `;

  Navbar.afterRender();
  View.afterRender && View.afterRender(params);
  window.scrollTo(0, 0);
}

export function navigateTo(hash) {
  if (window.location.hash === hash) {
    return renderRoute();
  }

  window.location.hash = hash;
}

export function initRouter() {
  window.addEventListener('hashchange', renderRoute);
  return renderRoute();
}
