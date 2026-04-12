export function renderCreateProductForm() {
  return `
    <div class="card shadow-sm border-0 p-4">
      <h5>Thêm sản phẩm mới</h5>
      <form id="createProductForm">
        <div class="mb-3">
          <label class="form-label">Tên sản phẩm</label>
          <input id="productName" class="form-control" required />
        </div>
        <div class="mb-3">
          <label class="form-label">Danh mục</label>
          <input id="productCategory" class="form-control" required />
        </div>
        <div class="mb-3">
          <label class="form-label">Giá (VND)</label>
          <input id="productPrice" type="number" class="form-control" required />
        </div>
        <div class="mb-3">
          <label class="form-label">Tình trạng</label>
          <select id="productStatus" class="form-select" required>
            <option value="Còn hàng">Còn hàng</option>
            <option value="Ít hàng">Ít hàng</option>
            <option value="Hết hàng">Hết hàng</option>
          </select>
        </div>
        <button class="btn btn-outline-success w-100" type="submit">Tạo sản phẩm</button>
      </form>
    </div>
  `;
}

export function setupCreateProductForm(onSubmit) {
  document.getElementById('createProductForm')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    onSubmit();
  });
}
