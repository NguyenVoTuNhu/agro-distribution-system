import { setProducts } from './state.js';
import { initRouter, renderRoute } from './router.js';
import { getProducts } from './api.js';

function normalizeProductResponse(response) {
  if (Array.isArray(response)) return response;
  if (response?.data) return response.data;
  if (response?.products) return response.products;
  return [];
}

async function loadProducts() {
  try {
    const data = await getProducts();
    const products = normalizeProductResponse(data);

    setProducts(products);
    console.log('✅ Products loaded:', products);
    return products;
  } catch (error) {
    console.error('❌ Lỗi khi tải sản phẩm:', error);
    return [];
  }
}

export async function initApp() {
  initRouter();
  await loadProducts();
  renderRoute();
}