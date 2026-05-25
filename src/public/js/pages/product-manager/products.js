const API = {
  PRODUCTS: '/api/products',
  CATEGORIES: '/api/products/categories',
  UNITS: '/api/products/units',
  STATUSES: '/api/products/statuses',

  // THÊM: dữ liệu phục vụ thuốc BVTV
  CROPS: '/api/products/crops',
  PESTS: '/api/products/pests',
  TOXICITY_LEVELS: '/api/products/toxicity-levels'
};

let state = {
  page: 1,
  limit: 10,
  keyword: '',
  categoryId: '',
  sort: 'newest',
  totalPages: 1,
  mode: 'create'
};

const productTableBody = document.querySelector('#productTableBody');
const tableSummary = document.querySelector('#tableSummary');

const searchInput = document.querySelector('#searchInput');
const categoryFilter = document.querySelector('#categoryFilter');
const sortFilter = document.querySelector('#sortFilter');
const filterBtn = document.querySelector('#filterBtn');
const resetFilterBtn = document.querySelector('#resetFilterBtn');

const prevPageBtn = document.querySelector('#prevPageBtn');
const nextPageBtn = document.querySelector('#nextPageBtn');
const pageInfo = document.querySelector('#pageInfo');

const productModal = document.querySelector('#productModal');
const modalTitle = document.querySelector('#modalTitle');
const openCreateModalBtn = document.querySelector('#openCreateModalBtn');
const closeModalBtn = document.querySelector('#closeModalBtn');
const cancelModalBtn = document.querySelector('#cancelModalBtn');
const productForm = document.querySelector('#productForm');

// THÊM: DOM cho phần thuốc BVTV
const isPesticideProduct = document.querySelector('#isPesticideProduct');
const pesticideSection = document.querySelector('#pesticideSection');

function formatMoney(value) {
  return Number(value || 0).toLocaleString('vi-VN') + ' đ';
}

// function getAuthFetchOptions(options = {}) {
//   return {
//     ...options,
//     credentials: 'include',
//     headers: {
//       'Content-Type': 'application/json',
//       ...(options.headers || {})
//     }
//   };
// }


function getToken() {
  return (
    localStorage.getItem('accessToken') ||
    sessionStorage.getItem('accessToken') ||
    localStorage.getItem('token') ||
    sessionStorage.getItem('token')
  );
}

function getAuthFetchOptions(options = {}) {
  const token = getToken();

  return {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  };
}

async function fetchJSON(url, options = {}) {
  const response = await fetch(url, getAuthFetchOptions(options));
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || 'Có lỗi xảy ra');
  }

  return data;
}

function clearErrors() {
  document.querySelectorAll('.error-message').forEach(el => {
    el.textContent = '';
  });
}

function showError(id, message) {
  const el = document.querySelector(id);
  if (el) el.textContent = message;
}

function validateForm(payload) {
  clearErrors();

  let isValid = true;

  if (!payload.ProductName) {
    showError('#errorProductName', 'Vui lòng nhập tên sản phẩm');
    isValid = false;
  }

  if (payload.Price === null || Number.isNaN(payload.Price) || payload.Price < 0) {
    showError('#errorPrice', 'Giá bán không hợp lệ');
    isValid = false;
  }

  if (!payload.CategoryID) {
    showError('#errorCategoryID', 'Vui lòng chọn danh mục');
    isValid = false;
  }

  if (!payload.UnitID) {
    showError('#errorUnitID', 'Vui lòng chọn đơn vị tính');
    isValid = false;
  }

  if (!payload.StatusID) {
    showError('#errorStatusID', 'Vui lòng chọn trạng thái');
    isValid = false;
  }

  return isValid;
}

function buildProductQuery() {
  const params = new URLSearchParams();

  params.set('page', state.page);
  params.set('limit', state.limit);

  if (state.keyword) {
    params.set('keyword', state.keyword);
  }

  if (state.categoryId) {
    params.set('categoryId', state.categoryId);
  }

  if (state.sort) {
    params.set('sort', state.sort);
  }

  return params.toString();
}

async function loadCategories() {
  const result = await fetchJSON(API.CATEGORIES);
  const categories = result.data || [];

  categoryFilter.innerHTML = '<option value="">Tất cả danh mục</option>';

  const categorySelect = document.querySelector('#CategoryID');
  categorySelect.innerHTML = '<option value="">-- Chọn danh mục --</option>';

  categories.forEach(category => {
    const id = category.id || category.CategoryID;
    const name = category.name || category.CategoryName;

    categoryFilter.innerHTML += `
      <option value="${id}">${name}</option>
    `;

    categorySelect.innerHTML += `
      <option value="${id}">${name}</option>
    `;
  });
}

async function loadUnits() {
  const result = await fetchJSON(API.UNITS);
  const units = result.data || [];

  const unitSelect = document.querySelector('#UnitID');
  unitSelect.innerHTML = '<option value="">-- Chọn đơn vị --</option>';

  units.forEach(unit => {
    const id = unit.id || unit.PUnitID;
    const name = unit.name || unit.Name;

    unitSelect.innerHTML += `
      <option value="${id}">${name}</option>
    `;
  });
}

async function loadStatuses() {
  const result = await fetchJSON(API.STATUSES);
  const statuses = result.data || [];

  const statusSelect = document.querySelector('#StatusID');
  statusSelect.innerHTML = '<option value="">-- Chọn trạng thái --</option>';

  statuses.forEach(status => {
    const id = status.id || status.StatusID;
    const name = status.name || status.Name;

    statusSelect.innerHTML += `
      <option value="${id}">${name}</option>
    `;
  });
}

async function loadCrops() {
  const cropSelect = document.querySelector('#CropIDs');

  if (!cropSelect) {
    console.warn('Không tìm thấy select #CropIDs');
    return;
  }

  const result = await fetchJSON(API.CROPS);

  console.log('CROPS RESULT:', result);

  const crops = result.data || [];

  cropSelect.innerHTML = '';

  crops.forEach(crop => {
    const id = crop.id || crop.CropID;
    const name = crop.name || crop.Name;

    cropSelect.innerHTML += `
      <option value="${id}">
        ${name}
      </option>
    `;
  });
}

async function loadPests() {
  const pestSelect = document.querySelector('#PestIDs');

  if (!pestSelect) {
    console.warn('Không tìm thấy select #PestIDs');
    return;
  }

  const result = await fetchJSON(API.PESTS);

  console.log('PESTS RESULT:', result);

  const pests = result.data || [];

  pestSelect.innerHTML = '';

  pests.forEach(pest => {
    const id = pest.id || pest.PestID;
    const name = pest.name || pest.PestName;

    pestSelect.innerHTML += `
      <option value="${id}">
        ${name}
      </option>
    `;
  });
}

// THÊM: load mức độc cho ToxicID
async function loadToxicityLevels() {
  const toxicSelect = document.querySelector('#ToxicID');
  if (!toxicSelect) return;

  const result = await fetchJSON(API.TOXICITY_LEVELS);
  const levels = result.data || [];

  toxicSelect.innerHTML = '<option value="">-- Chọn mức độc --</option>';

  levels.forEach(level => {
    const id = level.id || level.ToxicID;
    const name = level.level || level.Level || level.name || level.Name;

    toxicSelect.innerHTML += `
      <option value="${id}">${name}</option>
    `;
  });
}

async function loadProducts() {
  const query = buildProductQuery();
  const result = await fetchJSON(`${API.PRODUCTS}?${query}`);

  const payload = result.data || {};
  const products = payload.items || payload || [];
  const pagination = payload.pagination || {
    page: state.page,
    totalPages: 1,
    total: Array.isArray(products) ? products.length : 0
  };

  state.totalPages = pagination.totalPages || 1;

  renderProducts(Array.isArray(products) ? products : []);
  renderPagination(pagination);
}

function getCategoryName(product) {
  return product.CategoryName || product.category?.name || 'Chưa phân loại';
}

function getUnitName(product) {
  return product.UnitName || product.unit?.name || 'Chưa có';
}

function getStatusName(product) {
  return product.StatusName || product.status?.name || 'Chưa có';
}

function getProductId(product) {
  return product.ProductID || product.id;
}

function renderProducts(products) {
  if (!products.length) {
    productTableBody.innerHTML = `
      <tr>
        <td colspan="7" class="empty-cell">Không có sản phẩm nào</td>
      </tr>
    `;

    tableSummary.textContent = 'Không có dữ liệu';
    return;
  }

  tableSummary.textContent = `Hiển thị ${products.length} sản phẩm`;

  productTableBody.innerHTML = products.map(product => {
    const productId = getProductId(product);

    return `
      <tr>
        <td>${product.SKU || product.sku || 'Chưa có SKU'}</td>

        <td>
          <div class="product-name">
            <strong>${product.ProductName || product.name || ''}</strong>
            <small>${product.Brand || product.brand || ''}</small>
          </div>
        </td>

        <td>${getCategoryName(product)}</td>

        <td>${getUnitName(product)}</td>

        <td>
          <span class="price-text">${formatMoney(product.Price || product.price)}</span>
        </td>

        <td>
          <span class="status-badge">${getStatusName(product)}</span>
        </td>

        <td>
          <div class="action-group">
            <button class="icon-btn edit-btn" data-id="${productId}">
              <i class="fa-solid fa-pen"></i>
            </button>

            <button class="icon-btn delete-btn" data-id="${productId}">
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function renderPagination(pagination) {
  const page = pagination.page || state.page;
  const totalPages = pagination.totalPages || 1;

  pageInfo.textContent = `Trang ${page} / ${totalPages}`;

  prevPageBtn.disabled = page <= 1;
  nextPageBtn.disabled = page >= totalPages;
}

function openModal(mode = 'create') {
  state.mode = mode;
  productModal.classList.remove('hidden');

  if (mode === 'create') {
    modalTitle.textContent = 'Thêm sản phẩm';
  } else {
    modalTitle.textContent = 'Cập nhật sản phẩm';
  }
}

function closeModal() {
  productModal.classList.add('hidden');
  productForm.reset();
  document.querySelector('#ProductID').value = '';
  state.mode = 'create';

  // THÊM: reset phần thuốc BVTV
  if (isPesticideProduct) {
    isPesticideProduct.checked = false;
  }

  if (pesticideSection) {
    pesticideSection.classList.add('hidden');
  }

  clearErrors();
}

// THÊM: lấy danh sách id từ select multiple
function getMultiSelectValues(selector) {
  const select = document.querySelector(selector);

  if (!select) return [];

  return Array.from(select.selectedOptions)
    .map(option => Number(option.value))
    .filter(value => Number.isInteger(value) && value > 0);
}

function getFormPayload() {
  const payload = {
    ProductName: document.querySelector('#ProductName').value.trim(),
    Price: Number(document.querySelector('#Price').value),
    CategoryID: Number(document.querySelector('#CategoryID').value),
    UnitID: Number(document.querySelector('#UnitID').value),
    StatusID: Number(document.querySelector('#StatusID').value),
    IsActive: Number(document.querySelector('#IsActive').value),

    Brand: document.querySelector('#Brand').value.trim() || null,
    OriginCountry: document.querySelector('#OriginCountry').value.trim() || null,
    Weight: document.querySelector('#Weight').value
      ? Number(document.querySelector('#Weight').value)
      : null,

    Description: document.querySelector('#Description').value.trim() || null,
    TechnicalContent: document.querySelector('#TechnicalContent').value.trim() || null,
    UsageInstructions: document.querySelector('#UsageInstructions').value.trim() || null
  };

  // THÊM: nếu tick thuốc BVTV thì gửi thêm pesticideData
  if (isPesticideProduct?.checked) {
    payload.pesticideData = {
      Name: document.querySelector('#PesticideName')?.value.trim() || payload.ProductName,
      Description: document.querySelector('#PesticideDescription')?.value.trim() || null,

      Dosage: document.querySelector('#Dosage')?.value.trim() || null,
      Method: document.querySelector('#Method')?.value.trim() || null,
      Time: document.querySelector('#Time')?.value.trim() || null,
      Harvest_interval: document.querySelector('#HarvestInterval')?.value.trim() || null,
      Safety_warning: document.querySelector('#SafetyWarning')?.value.trim() || null,

      ToxicID: document.querySelector('#ToxicID')?.value
        ? Number(document.querySelector('#ToxicID').value)
        : null,

      Precaution: document.querySelector('#Precaution')?.value.trim() || null,

      CropIDs: getMultiSelectValues('#CropIDs'),
      PestIDs: getMultiSelectValues('#PestIDs')
    };
  }

  return payload;
}

async function handleSubmit(e) {
  e.preventDefault();

  const payload = getFormPayload();

  if (!validateForm(payload)) return;

  const productId = document.querySelector('#ProductID').value;

  try {
    if (state.mode === 'create') {
      await fetchJSON(API.PRODUCTS, {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      alert('Tạo sản phẩm thành công');
    } else {
      await fetchJSON(`${API.PRODUCTS}/${productId}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });

      alert('Cập nhật sản phẩm thành công');
    }

    closeModal();
    await loadProducts();

  } catch (error) {
    alert(error.message || 'Lưu sản phẩm thất bại');
  }
}

async function handleEdit(productId) {
  try {
    const result = await fetchJSON(`${API.PRODUCTS}/${productId}`);
    const product = result.data;

    document.querySelector('#ProductID').value = product.ProductID || product.id || productId;
    document.querySelector('#ProductName').value = product.ProductName || product.name || '';
    document.querySelector('#Price').value = product.Price || product.price || 0;
    document.querySelector('#CategoryID').value = product.CategoryID || product.category?.id || '';
    document.querySelector('#UnitID').value = product.UnitID || product.unit?.id || '';
    document.querySelector('#StatusID').value = product.StatusID || product.status?.id || '';
    document.querySelector('#IsActive').value = Number(product.IsActive ?? product.isActive ?? 1);

    document.querySelector('#Brand').value = product.Brand || product.brand || '';
    document.querySelector('#OriginCountry').value = product.OriginCountry || product.originCountry || '';
    document.querySelector('#Weight').value = product.Weight || product.weight || '';

    document.querySelector('#Description').value = product.Description || product.description || '';
    document.querySelector('#TechnicalContent').value = product.TechnicalContent || product.technicalContent || '';
    document.querySelector('#UsageInstructions').value = product.UsageInstructions || product.usageInstructions || '';

    // Không tự bật phần thuốc BVTV khi edit vì hiện PUT chỉ cập nhật bảng products
    if (isPesticideProduct) {
      isPesticideProduct.checked = false;
    }

    if (pesticideSection) {
      pesticideSection.classList.add('hidden');
    }

    openModal('edit');

  } catch (error) {
    alert(error.message || 'Không tải được sản phẩm');
  }
}

async function handleDelete(productId) {
  const confirmed = confirm('Bạn có chắc muốn xóa sản phẩm này không?');

  if (!confirmed) return;

  try {
    await fetchJSON(`${API.PRODUCTS}/${productId}`, {
      method: 'DELETE'
    });

    alert('Xóa sản phẩm thành công');
    await loadProducts();

  } catch (error) {
    alert(error.message || 'Xóa sản phẩm thất bại');
  }
}

function bindEvents() {
  openCreateModalBtn.addEventListener('click', () => openModal('create'));
  closeModalBtn.addEventListener('click', closeModal);
  cancelModalBtn.addEventListener('click', closeModal);

  productForm.addEventListener('submit', handleSubmit);

  // THÊM: bật/tắt form thuốc BVTV
  isPesticideProduct?.addEventListener('change', () => {
    if (!pesticideSection) return;

    if (isPesticideProduct.checked) {
      pesticideSection.classList.remove('hidden');
    } else {
      pesticideSection.classList.add('hidden');
    }
  });

  filterBtn.addEventListener('click', () => {
    state.page = 1;
    state.keyword = searchInput.value.trim();
    state.categoryId = categoryFilter.value;
    state.sort = sortFilter.value;
    loadProducts();
  });

  resetFilterBtn.addEventListener('click', () => {
    searchInput.value = '';
    categoryFilter.value = '';
    sortFilter.value = 'newest';

    state.page = 1;
    state.keyword = '';
    state.categoryId = '';
    state.sort = 'newest';

    loadProducts();
  });

  prevPageBtn.addEventListener('click', () => {
    if (state.page > 1) {
      state.page -= 1;
      loadProducts();
    }
  });

  nextPageBtn.addEventListener('click', () => {
    if (state.page < state.totalPages) {
      state.page += 1;
      loadProducts();
    }
  });

  productTableBody.addEventListener('click', (e) => {
    const editBtn = e.target.closest('.edit-btn');
    const deleteBtn = e.target.closest('.delete-btn');

    if (editBtn) {
      handleEdit(editBtn.dataset.id);
    }

    if (deleteBtn) {
      handleDelete(deleteBtn.dataset.id);
    }
  });
}

async function init() {
  bindEvents();

  try {
    await Promise.all([
      loadCategories(),
      loadUnits(),
      loadStatuses(),

      // THÊM: load dữ liệu cho phần thuốc BVTV
      loadCrops(),
      loadPests(),
      loadToxicityLevels()
    ]);

    await loadProducts();

  } catch (error) {
    alert(error.message || 'Không tải được dữ liệu sản phẩm');
  }
}

document.addEventListener('DOMContentLoaded', init);