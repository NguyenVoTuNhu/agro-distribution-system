import '../css/detail.css';

export default function renderProductDetail(product) {
  const app = document.getElementById('app');

  if (!product) {
    app.innerHTML = `<h2>Không tìm thấy sản phẩm</h2>`;
    return;
  }

  app.innerHTML = `
    <div class="product-detail">
      <h1>${product.name}</h1>
      <p>${product.description}</p>
      <p>💰 ${product.price}</p>
      <p>📦 ${product.quantity}</p>
    </div>
  `;
}