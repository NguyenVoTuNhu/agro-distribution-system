// ✅ Biến toàn cục lưu trữ dữ liệu gốc từ API
let allInventoryItems = [];
// ✅ Biến toàn cục lưu bản đồ ánh xạ: ProductID -> CategoryID để phục vụ việc lọc danh mục
let productCategoryMap = {};

async function loadInventory() {
  try {
    // 1. Gọi API lấy dữ liệu tồn kho (Giữ nguyên gốc)
    const res = await fetch('/api/inventory');
    const result = await res.json();

    console.log("API inventory:", result);

    if (!result.success) {
      console.error("API lỗi:", result.message);
      return;
    }

    if (!Array.isArray(result.data)) {
      console.error("Data không phải array:", result.data);
      return;
    }

    allInventoryItems = result.data;

    // 2. Chạy tải danh mục sản phẩm (Đã cô lập lỗi, không lo bị chặn hiển thị bảng nữa)
    await loadProductCategories();

    // 3. Render hiển thị bảng dữ liệu ra màn hình
    renderTable(allInventoryItems);

  } catch (err) {
    console.error('Lỗi load inventory:', err);
  }
}

// ✅ Hàm bổ sung: Lấy danh sách sản phẩm để map ProductID với CategoryID (Đã sửa bọc lót chữ hoa/thường)
async function loadProductCategories() {
  try {
    const res = await fetch('/api/products'); 
    
    if (!res.ok) {
      console.warn("Không tìm thấy endpoint /api/products, hệ thống sẽ kiểm tra dữ liệu nội bộ.");
      return;
    }

    const result = await res.json();
    
    if (result.success && Array.isArray(result.data)) {
      result.data.forEach(prod => {
        // 💡 ĐỌC ĐÚNG CẤU TRÚC: prod.id và prod.category.id từ API của bạn
        const pId = prod.id || prod.ProductID || prod.productid;
        
        // Kiểm tra nếu có object category thì bốc lấy id bên trong nó
        const cId = (prod.category && prod.category.id) ? prod.category.id : (prod.CategoryID || prod.categoryid);

        if (pId) {
          productCategoryMap[pId.toString()] = cId ? cId.toString() : '';
        }
      });
      console.log("Bản đồ danh mục đã ánh xạ chuẩn:", productCategoryMap);
    }
  } catch (err) {
    console.error('Không thể tải danh mục sản phẩm từ bên ngoài:', err);
  }
}

function renderTable(items) {
  const tbody = document.getElementById('inventoryTableBody');
  tbody.innerHTML = '';

  items.forEach((item, index) => {
    const rack = item.LocationRacks || item.locationrack || '---';
    
    // 💡 SỬA TẠI ĐÂY: Ép kiểu số thực đề phòng DB trả về dạng chuỗi "0"
    const quantity = parseFloat(item.TotalPhysicalQty || item.totalphysicalqty || item.quantity || 0);
    const allocated = parseFloat(item.TotalAllocatedQty || item.totalallocatedqty || 0);
    const min = parseFloat(item.MinStockLevel || item.minstocklevel || 0);

    // Tính toán trạng thái dựa trên số đã ép kiểu chuẩn
    const status = getStatus(quantity, min);

    const tr = document.createElement("tr");

    tr.innerHTML = `
        <td>${index + 1}</td>
        <td>${item.ProductName || item.name}</td>
        <td>${rack}</td>
        <td>${quantity}</td>
        <td>${allocated}</td>
        <td>${min}</td>
        <td>${status}</td>
    `;

    // ✅ FIX CSP (giữ nguyên logic)
    tr.addEventListener("click", () => {
      const pId = item.ProductID || item.productid || item.id;
      viewLots(pId);
    });

    tbody.appendChild(tr);
  });
}

// ✅ CLICK XEM LÔ (Giữ nguyên gốc)
async function viewLots(productId) {
  try {
    const res = await fetch(`/api/inventory/lots/${productId}`);
    const result = await res.json();

    console.log("Lots:", result);

    if (!result.success) {
      alert(result.message);
      return;
    }

    renderLotModal(result.data);

  } catch (err) {
    console.error(err);
  }
}

// ✅ RENDER MODAL (Giữ nguyên gốc)
function renderLotModal(lots) {
  const tbody = document.getElementById('lotTableBody');
  tbody.innerHTML = '';

  lots.forEach(lot => {
    tbody.innerHTML += `
      <tr>
        <td>${lot.BatchNumber}</td>
        <td>${lot.ExpiryDate || '-'}</td>
        <td>${lot.LocationRack || '-'}</td>
        <td>${lot.Quantity}</td>
        <td>${lot.AllocatedQuantity}</td>
      </tr>
    `;
  });

  document.getElementById('lotModal').classList.add('show');
}

// ✅ ĐÓNG MODAL (Giữ nguyên gốc)
function closeModal() {
  document.getElementById('lotModal').classList.remove('show');
}

// ✅ FIX CHẮC CHẮN: dùng event delegation (giữ nguyên gốc)
document.addEventListener("DOMContentLoaded", () => {
  loadInventory();

  document.addEventListener("click", (e) => {
    if (e.target.id === "closeModalBtn") {
      closeModal();
    }
    if (e.target.id === "lotModal") {
      closeModal();
    }
  });
});

// (giữ nguyên gốc)
function getStatus(quantity, min) {
  if (quantity === 0) return 'Hết hàng';
  if (quantity < min) return 'Sắp hết';
  return 'Bình thường';
}

// LOGIC SẮP XẾP BẢNG TỒN KHO (Giữ nguyên gốc 100%)
document.addEventListener('DOMContentLoaded', () => {
    const table = document.querySelector('table'); 
    if (!table) return;

    const headers = table.querySelectorAll('th.sortable');
    const tbody = table.querySelector('tbody');

    headers.forEach(header => {
        header.addEventListener('click', () => {
            const sortType = header.getAttribute('data-sort');
            const currentDirection = header.classList.contains('asc') ? 'desc' : 'asc';
            
            headers.forEach(h => {
                h.classList.remove('asc', 'desc');
                const icon = h.querySelector('.sort-icon');
                if (icon) icon.className = 'fa-solid fa-sort sort-icon';
            });

            header.classList.add(currentDirection);
            const currentIcon = header.querySelector('.sort-icon');
            if (currentIcon) {
                currentIcon.className = currentDirection === 'asc' 
                    ? 'fa-solid fa-sort-up sort-icon' 
                    : 'fa-solid fa-sort-down sort-icon';
            }

            const rows = Array.from(tbody.querySelectorAll('tr'));
            const index = Array.from(header.parentNode.children).indexOf(header);

            const sortedRows = rows.sort((rowA, rowB) => {
                const cellA = rowA.children[index].textContent.trim();
                const cellB = rowB.children[index].textContent.trim();

                const numA = parseFloat(cellA.replace(/[^0-9.-]/g, ''));
                const numB = parseFloat(cellB.replace(/[^0-9.-]/g, ''));

                if (!isNaN(numA) && !isNaN(numB)) {
                    return currentDirection === 'asc' ? numA - numB : numB - numA;
                } else {
                    return currentDirection === 'asc' 
                        ? cellA.localeCompare(cellB, 'vi', { sensitivity: 'base' })
                        : cellB.localeCompare(cellA, 'vi', { sensitivity: 'base' });
                }
            });

            while (tbody.firstChild) {
                tbody.removeChild(tbody.firstChild);
            }
            tbody.append(...sortedRows);

            const allRows = tbody.querySelectorAll('tr');
            allRows.forEach((row, idx) => {
                if(row.children[0]) {
                    row.children[0].textContent = idx + 1;
                }
            });
        });
    });
});

// ✅ HÀM XỬ LÝ LỌC ĐA NĂNG: TÌM KIẾM + TRẠNG THÁI + DANH MỤC (ĐÃ ĐỒNG BỘ ÉP KIỂU SỐ LƯỢNG)
function filterInventory() {
  const searchInput = document.getElementById('inventorySearchInput');
  const statusFilter = document.getElementById('inventoryStatusFilter');
  const categoryFilter = document.getElementById('inventoryCategoryFilter');
  
  if (!searchInput || !statusFilter || !categoryFilter) return;

  const keyword = searchInput.value.toLowerCase().trim();
  const selectedStatus = statusFilter.value;
  const selectedCategory = categoryFilter.value.toString().trim(); 

  const filteredItems = allInventoryItems.filter(item => {
    // 1. Lấy thông tin cơ bản của item tồn kho
    const productName = (item.ProductName || item.name || '').toLowerCase();
    
    // Lấy chính xác ProductID của item tồn kho
    const currentProductId = item.ProductID || item.productid || item.id || '';
    const productIdStr = currentProductId.toString().toLowerCase();
    
    // 2. Tra cứu danh mục sản phẩm từ bản đồ ánh xạ bằng Key chính xác
    let itemCategoryID = '';
    if (item.CategoryID || item.categoryid) {
      itemCategoryID = (item.CategoryID || item.categoryid).toString();
    } else if (currentProductId && productCategoryMap[currentProductId.toString()]) {
      itemCategoryID = productCategoryMap[currentProductId.toString()].toString();
    }

    // 3. Tính toán trạng thái tồn kho (Đồng bộ bọc kiểm tra tên thuộc tính như hàm renderTable)
    const quantity = parseFloat(item.TotalPhysicalQty || item.totalphysicalqty || item.quantity || 0);
    const min = parseFloat(item.MinStockLevel || item.minstocklevel || 0);
    const currentStatus = getStatus(quantity, min);

    // --- TIẾN HÀNH ĐỐI CHIẾU CÁC ĐIỀU KIỆN ---
    
    // Điều kiện 1: Khớp từ khóa tìm kiếm nhanh (Tên hoặc ID)
    const matchesKeyword = productName.includes(keyword) || productIdStr.includes(keyword);

    // Điều kiện 2: Khớp bộ lọc trạng thái kho
    const matchesStatus = (selectedStatus === 'all') || (currentStatus === selectedStatus);

    // Điều kiện 3: Khớp CategoryID dựa trên chuỗi đã chuẩn hóa
    const matchesCategory = (selectedCategory === 'all') || (itemCategoryID === selectedCategory);

    // Trả về true nếu thỏa mãn tất cả 3 bộ lọc cùng lúc
    return matchesKeyword && matchesStatus && matchesCategory;
  });

  // Render lại bảng với danh sách đã lọc sạch
  renderTable(filteredItems);
}

// ✅ LẮNG NGHE SỰ KIỆN THAY ĐỔI CỦA CÁC CÔNG CỤ LỌC
document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById('inventorySearchInput');
  const statusFilter = document.getElementById('inventoryStatusFilter');
  const categoryFilter = document.getElementById('inventoryCategoryFilter');

  if (searchInput) searchInput.addEventListener('input', filterInventory);
  if (statusFilter) statusFilter.addEventListener('change', filterInventory);
  if (categoryFilter) categoryFilter.addEventListener('change', filterInventory);
});