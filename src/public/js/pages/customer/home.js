const API = "/api/products";

/* ================= STATE ================= */
let state = {
  keyword: "",
  category: "",
};

let allProducts = [];
let debounceTimer = null;

/* ================= INIT ================= */
document.addEventListener("DOMContentLoaded", () => {
  initSearch();
  initCategory();
  loadProducts();
});

/* ================= LOAD DATA ================= */
async function loadProducts() {
  try {
    const res = await fetch(API, {
      credentials: 'include'
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Không tải được sản phẩm');
    }

    const payload = data.data || data;

    allProducts = Array.isArray(payload)
      ? payload
      : payload.items || [];

    renderProducts(allProducts);

  } catch (err) {
    console.error("Load products error:", err);
  }
}

/* ================= SEARCH INIT ================= */
function initSearch() {
  const input = document.getElementById("searchInput");
  const btn = document.getElementById("searchBtn");

  const handleSearch = () => {
    state.keyword = input?.value.trim() || "";
    debounceSearch();
  };

  btn?.addEventListener("click", handleSearch);

  input?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleSearch();
  });

  input?.addEventListener("input", (e) => {
    state.keyword = e.target.value.trim();
    debounceSearch();
  });
}

/* ================= CATEGORY INIT ================= */
function initCategory() {
  document.querySelectorAll(".category-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.category = btn.dataset.id || "";

      document.querySelectorAll(".category-btn")
        .forEach(b => b.classList.remove("active"));

      btn.classList.add("active");

      debounceSearch();
    });
  });
}

/* ================= DEBOUNCE ================= */
function debounceSearch(delay = 300) {
  clearTimeout(debounceTimer);

  debounceTimer = setTimeout(() => {
    searchProducts();
  }, delay);
}

/* ================= LOCAL SEARCH ================= */
function searchProducts() {
  const keyword = normalizeText(state.keyword);
  const category = state.category;

  let result = [...allProducts];

  if (category) {
    result = result.filter(p =>
      String(p.CategoryID || p.category?.id || p.categoryId) === String(category)
    );
  }

  if (keyword) {
    result = result.filter(p => {
      const name = p.ProductName || p.name || '';
      const sku = p.SKU || '';
      const brand = p.Brand || p.brand || '';

      return (
        normalizeText(name).includes(keyword) ||
        normalizeText(sku).includes(keyword) ||
        normalizeText(brand).includes(keyword)
      );
    });
  }

  renderProducts(result);
}

/* ================= NORMALIZE TEXT ================= */
function normalizeText(str) {
  return (str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/* ================= RENDER ================= */
function renderProducts(products = []) {
  const container = document.getElementById("productList");
  if (!container) return;

  if (!Array.isArray(products) || !products.length) {
    container.innerHTML = `<p class="empty">Không có sản phẩm</p>`;
    return;
  }

  container.innerHTML = products.map(p => {
    const productId = p.ProductID || p.id;
    const productName = p.ProductName || p.name || "No name";
    const productPrice = p.Price || p.price || 0;

    const rawImage = p.image || p.ImageURL;

    const imageSrc =
      typeof rawImage === "string"
        ? rawImage
        : rawImage?.url ||
          rawImage?.path ||
          "/images/uploads/products/default.jpg";

    return `
      <div class="product-card">
        <img src="${imageSrc}" alt="${productName}">
        <h3>${productName}</h3>
        <p class="price">${formatPrice(productPrice)}</p>

        <div class="product-actions">
          <button class="btn-detail" data-id="${productId}">
            Xem chi tiết
          </button>
        </div>
      </div>
    `;
  }).join("");
}

/* ================= DETAIL ================= */
function viewProductDetail(id) {
  window.location.href = `/product-detail/${id}`;
}

/* ================= FORMAT PRICE ================= */
function formatPrice(price) {
  return new Intl.NumberFormat("vi-VN").format(Number(price || 0)) + "₫";
}

/* ================= GLOBAL CLICK ================= */
document.addEventListener("click", (e) => {
  const btn = e.target.closest(".btn-detail");
  if (!btn) return;

  const id = btn.dataset.id;
  if (!id) return;

  viewProductDetail(id);
});