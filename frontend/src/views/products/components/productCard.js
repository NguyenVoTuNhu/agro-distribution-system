export default function renderProductCard(p) {
  return `
    <div class="product-card">

      <div class="product-image">
        <img src="https://via.placeholder.com/150" alt="${p.name}" />
      </div>

      <div class="product-info">
        <div class="product-name">${p.name}</div>
        <div class="product-meta">💰 ${p.price.toLocaleString()} đ</div>
        <div class="product-meta">📦 ${p.quantity}</div>
        <div class="product-meta">📂 ${p.category}</div>
        <div class="product-meta">📌 ${p.status}</div>
      </div>

      <button class="buy-btn">Mua ngay</button>

    </div>
  `;
}