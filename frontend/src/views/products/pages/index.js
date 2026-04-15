import '../css/index.css';
import '../css/header.css';
import '../css/footer.css';
import '../css/productCard.css';
import '../css/productSearch.css';


import renderHeader from '../components/header.js';
import renderFooter from '../components/footer.js';
import renderProductCard from '../components/productCard.js';
import { getCategoriesWithProducts } from '../services/productService.js';

export default function renderProductPage() {
  const app = document.getElementById('app');

  app.innerHTML = `
    <div class="product-page">

      <!-- HEADER -->
      <div id="header-slot"></div>

      <main class="product-container">

        <section class="product-main">

          <!-- LOW STOCK -->
          <section class="section-box low-stock">
            <h2 class="section-title">Sắp hết hàng</h2>
            <div id="low-stock-container" class="grid small-grid"></div>
          </section>

          <!-- CATEGORY -->
          <section class="section-box category">
            <h2 class="section-title">Danh mục sản phẩm</h2>
            <div id="category-container"></div>
          </section>

          <!-- SEARCH RESULT -->
          <section class="section-box">
            <h2 class="section-title">Kết quả tìm kiếm</h2>
            <div id="search-container" class="grid"></div>
          </section>

        </section>

        <!-- SIDEBAR -->
        <aside class="product-sidebar">
          <div class="sidebar-box">
            <h3>Gợi ý</h3>
          </div>
        </aside>

      </main>

      <!-- FOOTER -->
      <div id="footer-slot"></div>

    </div>
  `;

  renderHeader(document.getElementById('header-slot'));
  renderFooter(document.getElementById('footer-slot'));

   loadCategories()
  // loadLowStock();
  // setupSearch();
}

// async function loadCategories() {
//   const container = document.getElementById('category-container');

//   try {
//     const res = await getCategoriesWithProducts();
//     const categories = res.data || [];

//     // ❗ KHÔNG phá layout, chỉ inject vào container
//     container.innerHTML = categories.map(cat => {

//       return `
//         <div class="category-block">

//           <!-- giữ style section-box bên ngoài -->
//           <h3 class="category-subtitle">${cat.name}</h3>

//           <!-- CHỈ THAY GRID → SCROLL ROW -->
//           <div class="product-row">
//             ${cat.products.map(renderProductCard).join('')}
//           </div>

//         </div>
//       `;
//     }).join('');

//   } catch (err) {
//     console.error(err);
//     container.innerHTML = `<p>Lỗi load dữ liệu</p>`;
//   }
// }

async function loadCategories() {
  const container = document.getElementById('category-container');

  try {
    const res = await getCategoriesWithProducts();

    console.log("API:", res);

    const categories = Array.isArray(res?.data) ? res.data : [];

    container.innerHTML = categories.map(cat => {

      const products = Array.isArray(cat?.products)
        ? cat.products
        : [];

      return `
        <div class="category-block">

          <h3 class="category-subtitle">
            ${cat.name || 'Không có tên'}
          </h3>

          <div class="product-row">
            ${products.length
              ? products.map(p => {
                  try {
                    return renderProductCard(p);
                  } catch (e) {
                    console.error("CARD ERROR:", e, p);
                    return '';
                  }
                }).join('')
              : '<p>Không có sản phẩm</p>'
            }
          </div>

        </div>
      `;
    }).join('');

  } catch (err) {
    console.error("LOAD CATEGORY ERROR:", err);
    container.innerHTML = `<p>Lỗi load dữ liệu</p>`;
  }
}