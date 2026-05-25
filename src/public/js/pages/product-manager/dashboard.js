const API_DASHBOARD = '/api/products/dashboard';

function formatNumber(value) {
  return Number(value || 0).toLocaleString('vi-VN');
}

function formatMoney(value) {
  return Number(value || 0).toLocaleString('vi-VN') + 'đ';
}

async function fetchJSON(url) {
  const response = await fetch(url, {
    method: 'GET',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json'
    }
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || 'Không thể tải dữ liệu');
  }

  return data;
}

function setText(id, value) {
  const el = document.querySelector(`#${id}`);
  if (el) el.textContent = value;
}

function renderList(containerId, items, config) {
  const container = document.querySelector(`#${containerId}`);

  if (!container) return;

  if (!items || items.length === 0) {
    container.innerHTML = `
      <p class="empty-text">Chưa có dữ liệu</p>
    `;
    return;
  }

  container.innerHTML = items.map(item => {
    return `
      <div class="list-item">
        <div class="item-info">
          <h4>${item.ProductName || ''}</h4>
          <p>
            SKU: ${item.SKU || 'N/A'} 
            ${item.CategoryName ? `• ${item.CategoryName}` : ''}
          </p>
        </div>

        <div class="item-value ${config.valueClass || ''}">
          ${config.getValue(item)}
        </div>
      </div>
    `;
  }).join('');
}

async function loadDashboard() {
  const result = await fetchJSON(API_DASHBOARD);

  const data = result.data;

  setText('totalProducts', formatNumber(data.summary.totalProducts));
  setText('activeProducts', formatNumber(data.summary.activeProducts));
  setText('outOfStockProducts', formatNumber(data.summary.outOfStockProducts));
  setText('newProductsThisMonth', formatNumber(data.summary.newProductsThisMonth));

  renderList('bestSellingProducts', data.bestSellingProducts, {
    getValue: item => `${formatNumber(item.totalSold)} bán`
  });

  renderList('highStockProducts', data.highStockProducts, {
    getValue: item => `${formatNumber(item.AvailableQuantity)} tồn`
  });

  renderList('lowStockProducts', data.lowStockProducts, {
    valueClass: 'warning',
    getValue: item => `${formatNumber(item.AvailableQuantity)} còn`
  });

  renderList('reorderSuggestions', data.reorderSuggestions, {
    valueClass: 'orange',
    getValue: item => `Nhập ${formatNumber(item.suggestedQuantity)}`
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  try {
    await loadDashboard();
  } catch (error) {
    console.error(error);
    alert(error.message || 'Không tải được dashboard');
  }
});