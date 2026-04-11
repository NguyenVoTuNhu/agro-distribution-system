import state from '../../state.js';
import { createInventory } from '../../api.js';
import { showAlert } from '../../utils.js';
import { inventoryRow } from '../../components/inventoryRow.js';
import { navigateTo } from '../../router.js';

const InventoryView = {
  async render() {
    return `
      <div class="row gy-4">
        <div class="col-lg-7">
          <div class="card shadow-sm border-0 p-4">
            <h4 class="mb-3">Tồn kho hiện tại</h4>
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead class="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Tên hàng</th>
                    <th>Kho</th>
                    <th>Số lượng</th>
                    <th>Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  ${state.inventory.length ? state.inventory.map(inventoryRow).join('') : '<tr><td colspan="5" class="text-center text-muted">Chưa có dữ liệu tồn kho.</td></tr>'}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div class="col-lg-5">
          <div class="card shadow-sm border-0 p-4">
            <h4 class="mb-3">Thêm mục tồn kho</h4>
            <form id="inventoryForm">
              <div class="mb-3">
                <label class="form-label">Tên hàng</label>
                <input id="inventoryName" class="form-control" required />
              </div>
              <div class="mb-3">
                <label class="form-label">Kho</label>
                <input id="inventoryLocation" class="form-control" required />
              </div>
              <div class="mb-3">
                <label class="form-label">Số lượng</label>
                <input id="inventoryQuantity" type="number" class="form-control" required />
              </div>
              <div class="mb-3">
                <label class="form-label">Trạng thái</label>
                <select id="inventoryStatus" class="form-select" required>
                  <option value="Đủ">Đủ</option>
                  <option value="Ít">Ít</option>
                  <option value="Thiếu">Thiếu</option>
                </select>
              </div>
              <button class="btn btn-success w-100" type="submit">Lưu tồn kho</button>
            </form>
          </div>
        </div>
      </div>
    `;
  },

  afterRender() {
    document.getElementById('inventoryForm')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      try {
        const item = {
          name: document.getElementById('inventoryName').value.trim(),
          location: document.getElementById('inventoryLocation').value.trim(),
          quantity: Number(document.getElementById('inventoryQuantity').value),
          status: document.getElementById('inventoryStatus').value,
        };

        const createdItem = await createInventory(item);
        state.inventory.push(createdItem);
        showAlert('Mục tồn kho đã được thêm', 'success');
        navigateTo('#/inventory');
      } catch (error) {
        showAlert(error.message, 'danger');
      }
    });
  },
};

export default InventoryView;
