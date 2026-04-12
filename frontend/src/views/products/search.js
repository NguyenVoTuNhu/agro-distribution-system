export function renderProductSearch() {
  return `
    <div class="input-group w-100 w-md-auto">
      <input id="productSearch" type="search" class="form-control" placeholder="Tìm kiếm sản phẩm..." />
      <button id="clearSearch" class="btn btn-outline-secondary" type="button">Xóa</button>
    </div>
  `;
}

export function setupProductSearch(onSearch, onClear) {
  const searchInput = document.getElementById('productSearch');
  const clearButton = document.getElementById('clearSearch');

  searchInput?.addEventListener('input', () => {
    onSearch(searchInput.value.trim());
  });

  clearButton?.addEventListener('click', () => {
    if (searchInput) {
      searchInput.value = '';
      onClear();
    }
  });
}
