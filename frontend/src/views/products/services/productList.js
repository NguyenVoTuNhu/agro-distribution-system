import '../css/productList.css';
import { renderProductCard } from '../components/productCard.js';

/* ================== RENDER ================== */
export function renderProductList(products) {
  if (!products.length) {
    return `<p class="empty">Không có sản phẩm</p>`;
  }

  return `
    <div class="product-grid">
      ${products.map(renderProductCard).join('')}
    </div>
  `;
}