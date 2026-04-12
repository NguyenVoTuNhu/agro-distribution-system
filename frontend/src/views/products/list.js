import { productCard } from '../../components/productCard.js';

export function renderProductList(products) {
  if (!products.length) {
    return `
      <div class="alert alert-light border mt-3">
        <p class="mb-0">Không tìm thấy sản phẩm phù hợp.</p>
      </div>
    `;
  }

  return `
    <div class="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-4">
      ${products.map(productCard).join('')}
    </div>
  `;
}

export function attachProductListActions(onAddToCart) {
  document.querySelectorAll('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', () => {
      onAddToCart(Number(btn.dataset.id));
    });
  });

  document.querySelectorAll('.view-detail').forEach(btn => {
    btn.addEventListener('click', () => {
      location.hash = `#/products/${btn.dataset.id}`;
    });
  });
}