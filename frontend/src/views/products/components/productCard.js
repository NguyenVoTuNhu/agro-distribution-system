import '../css/productCard.css';

export function renderProductCard(product) {
  const isLowStock = product.quantity < 10;

  return `
    <div class="product-card ${isLowStock ? 'low-stock' : ''}">
      
      ${isLowStock ? '<span class="badge-low">⚠ Sắp hết</span>' : ''}

      <div class="product-name">${product.name}</div>
      <div class="product-meta">💰 ${product.price}</div>
      <div class="product-meta">📦 ${product.quantity}</div>
      <div class="product-meta">📂 ${product.category || 'N/A'}</div>

      <a href="#/products/${product.id}" class="btn-detail">
        👁 Xem chi tiết
      </a>
    </div>
  `;
}
