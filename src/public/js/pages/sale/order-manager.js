document.addEventListener("DOMContentLoaded", () => {

    // ================= FILTER =================
    const statCards = document.querySelectorAll(".stat-card");
    const rows = document.querySelectorAll("#orderTable tbody tr");

    statCards.forEach(card => {
        card.addEventListener("click", () => {
            const filter = card.dataset.filter;
            rows.forEach(row => {
                const status = row.dataset.status;
                if (filter === "ALL" || status === filter) {
                    row.style.display = "";
                } else {
                    row.style.display = "none";
                }
            });
        });
    });

    // ================= MODAL DETAILED (ĐÃ SỬA LỖI XUNG ĐỘT) =================
    const modal = document.getElementById("orderModal");
    const closeBtn = document.querySelector(".close");
    const detailBox = document.getElementById("orderDetail");
    const tableRows = document.querySelectorAll("#orderTable tbody tr");

    tableRows.forEach(row => {
        row.addEventListener("click", async (e) => {
            // NẾU CLICK TRÚNG NÚT HỦY HOẶC ICON TRONG NÚT HỦY THÌ KHÔNG MỞ MODAL CHI TIẾT
            if (e.target.closest('.cancel-order-btn')) {
                return; 
            }

            const orderId = row.dataset.id;
            try {
                const res = await fetch(`/api/orders/${orderId}`);
                if (!res.ok) {
                    throw new Error("API lỗi");
                }
                const order = await res.json();
                renderModal(order);
                modal.classList.remove("hidden");
            } catch (err) {
                console.error("FETCH ERROR:", err);
                alert("Không load được chi tiết đơn hàng");
            }
        });
    });

    // ================= XỬ LÝ HỦY ĐƠN HÀNG (THÊM MỚI) =================
    const tableBody = document.getElementById("orderTableBody");
    if (tableBody) {
        tableBody.addEventListener("click", async (e) => {
            const cancelBtn = e.target.closest('.cancel-order-btn');
            if (!cancelBtn) return;

            const orderId = cancelBtn.dataset.id;
            if (confirm(`Bạn có chắc chắn muốn hủy đơn hàng #${orderId} không?`)) {
                try {
                    // Gọi API hủy đơn hàng (bạn có thể đổi endpoint cho khớp với Backend của bạn nếu cần)
                    const res = await fetch(`/api/orders/${orderId}/cancel`, {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        }
                    });

                    const result = await res.json();
                    if (res.ok && result.success) {
                        alert("Hủy đơn hàng thành công!");
                        location.reload();
                    } else {
                        throw new Error(result.message || "Lỗi khi hủy đơn");
                    }
                } catch (err) {
                    console.error("CANCEL ERROR:", err);
                    alert("Không thể hủy đơn hàng: " + err.message);
                }
            }
        });
    }

    function renderModal(order) {
        let itemsHtml = order.items.map(item => `
            <tr>
                <td>${item.ProductName}</td>
                <td>${item.quantity}</td>
                <td>${Number(item.price).toLocaleString('vi-VN')}</td>
                <td>${Number(item.subtotal).toLocaleString('vi-VN')}</td>
            </tr>
        `).join('');

        detailBox.innerHTML = `
            <p><b>Mã đơn:</b> #${order.order_id}</p>
            <p><b>Khách hàng:</b> ${order.customer_name}</p>
            <p><b>Người tạo:</b> ${order.created_by_email}</p>
            <p><b>Trạng thái:</b> ${order.status}</p>
            <p><b>Tổng tiền:</b> ${Number(order.total_amount).toLocaleString('vi-VN')} đ</p>

            <hr/>

            <h3>Chi tiết sản phẩm</h3>

            <table class="table-detail">
                <thead>
                    <tr>
                        <th>Sản phẩm</th>
                        <th>Số lượng</th>
                        <th>Giá</th>
                        <th>Thành tiền</th>
                    </tr>
                </thead>
                <tbody>
                    ${itemsHtml}
                </tbody>
            </table>
        `;
    }

    // ================= CLOSE =================
    closeBtn.addEventListener("click", () => {
        modal.classList.add("hidden");
    });

    window.addEventListener("click", (e) => {
        if (e.target === modal) {
            modal.classList.add("hidden");
        }
    });

});

// ================= CREATE ORDER (NON-CASE-SENSITIVE SEARCH) =================
const openBtn = document.getElementById("openCreateOrder");
const createModal = document.getElementById("createOrderModal");
const closeCreateBtns = document.querySelectorAll(".close-create");
const productList = document.getElementById("productList");

let productData = [];

// OPEN MODAL
openBtn.addEventListener("click", async () => {
    createModal.classList.remove("hidden");
    await loadCustomers();

    try {
        const res = await fetch("/api/products");
        const data = await res.json();

        productData = data.data;

        productList.innerHTML = ""; // reset
        renderProductRow(); // tạo dòng đầu tiên
        calculateOrderTotal(); // reset tổng tiền về 0

    } catch (err) {
        console.error(err);
        alert("Không load được sản phẩm");
    }
});

// ===== HÀM TỰ ĐỘNG TÍNH TỔNG TIỀN =====
function calculateOrderTotal() {
    let totalOrderAmount = 0;
    const list = Array.isArray(productData) ? productData : (productData?.data || []);
    
    document.querySelectorAll(".product-row").forEach(row => {
        const inputSearch = row.querySelector(".product-search-input");
        const inputQty = row.querySelector(".quantity-input");
        
        if (inputSearch && inputQty) {
            const product_id = inputSearch.dataset.productId;
            
            let quantity = parseInt(inputQty.value);
            if (isNaN(quantity) || quantity < 1) {
                quantity = 0; 
            }
            
            const matchedProduct = list.find(p => {
                const id = p.ProductID || p.product_id || p.id;
                return String(id) === String(product_id);
            });
            
            if (matchedProduct) {
                const price = Number(matchedProduct.Price || matchedProduct.price || 0);
                totalOrderAmount += price * quantity;
            }
        }
    });
    
    const displayElement = document.getElementById("totalAmountDisplay");
    const inputElement = document.getElementById("totalAmountInput");
    
    if (displayElement) {
        displayElement.value = totalOrderAmount.toLocaleString('vi-VN') + ' đ';
    }
    if (inputElement) {
        inputElement.value = totalOrderAmount;
    }
}

// ===== RENDER ROW SẢN PHẨM MỚI =====
function renderProductRow() {
    const row = document.createElement("div");
    row.className = "product-row";
    
    const datalistId = "datalist_" + Date.now() + Math.floor(Math.random() * 1000);
    const list = Array.isArray(productData) ? productData : (productData?.data || []);

    row.innerHTML = `
        <input 
            type="text" 
            list="${datalistId}" 
            class="product-search-input" 
            placeholder="Gõ để tìm sản phẩm..." 
            style="margin-right: 5px; padding: 5px; flex: 1; min-width: 200px;" 
            required 
        />
        
        <datalist id="${datalistId}">
            ${list.map(p => {
                const id = p.ProductID || p.product_id || p.id;
                const name = p.ProductName || p.product_name || p.name || 'Sản phẩm không tên';
                const price = Number(p.Price || p.price || 0);
                
                // data-name lưu tên gốc viết thường/hoa của sản phẩm để JS dễ tìm kiếm
                return `<option data-id="${id}" data-name="${name}" value="${name} (${price.toLocaleString('vi-VN')} đ)"></option>`;
            }).join("")}
        </datalist>

        <input 
            type="number" 
            min="1" 
            step="1" 
            value="1" 
            class="quantity-input" 
            style="width: 60px; padding: 5px; margin-right: 5px;" 
            required 
        />
        <button type="button" class="remove-btn" style="background:#ff4d4d; color:white; border:none; padding:5px 10px; cursor:pointer;">X</button>
    `;

    const searchInput = row.querySelector(".product-search-input");
    const qtyInput = row.querySelector(".quantity-input");

    // XỬ LÝ LOGIC SO KHỚP TÌM KIẾM KHÔNG PHÂN BIỆT CHỮ HOA CHỮ THƯỜNG
    searchInput.addEventListener("input", () => {
        // Chuẩn hóa chuỗi người dùng gõ nhập về dạng chữ thường, xóa khoảng trắng thừa
        const userTypedValue = searchInput.value.trim().toLowerCase();
        const options = row.querySelectorAll(`datalist option`);
        let found = false;

        for (let opt of options) {
            const prodName = opt.dataset.name.toLowerCase(); // Tên sản phẩm gốc dạng chữ thường
            const fullOptionValue = opt.value.toLowerCase(); // Toàn bộ text của option dạng chữ thường

            // Nếu khớp chính xác với tên gốc HOẶC khớp với dòng tùy chọn hiển thị kèm giá tiền
            if (userTypedValue === prodName || userTypedValue === fullOptionValue) {
                searchInput.dataset.productId = opt.dataset.id;
                found = true;
                break;
            }
        }

        if (!found) {
            delete searchInput.dataset.productId;
        }

        calculateOrderTotal();
    });

    // Khóa ký tự đặc biệt ở ô số lượng
    qtyInput.addEventListener("keydown", (e) => {
        if (e.key === "-" || e.key === "+" || e.key === "e" || e.key === ".") {
            e.preventDefault();
        }
    });

    qtyInput.addEventListener("blur", () => {
        const val = parseInt(qtyInput.value);
        if (isNaN(val) || val < 1) {
            qtyInput.value = 1;
            calculateOrderTotal();
        }
    });

    qtyInput.addEventListener("input", () => {
        calculateOrderTotal();
    });

    row.querySelector(".remove-btn").addEventListener("click", () => {
        row.remove();
        calculateOrderTotal();
    });

    productList.appendChild(row);
}

// ===== add row =====
document.getElementById("addProductRow").addEventListener("click", () => {
    renderProductRow();
    calculateOrderTotal();
});

// ===== SUBMIT =====
// ===== SUBMIT FORM TẠO ĐƠN =====
document.getElementById("createOrderForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const customer_id = document.getElementById("customerSelect").value;
    const shipping_address = document.getElementById("shippingAddressInput").value.trim(); // Dùng .trim() để loại bỏ khoảng trắng
    const total_amount = document.getElementById("totalAmountInput").value;

    // 1. KIỂM TRA KHÁCH HÀNG
    if (!customer_id) {
        alert("Vui lòng chọn khách hàng!");
        return;
    }

    // 2. KIỂM TRA ĐỊA CHỈ NHẬN HÀNG
    if (shipping_address === "") {
        alert("Vui lòng nhập địa chỉ nhận hàng!");
        document.getElementById("shippingAddressInput").focus(); // Đưa con trỏ vào ô nhập
        return;
    }

    // 3. KIỂM TRA DANH SÁCH SẢN PHẨM
    const items = [];
    document.querySelectorAll(".product-row").forEach(row => {
        const inputSearch = row.querySelector(".product-search-input");
        const product_id = inputSearch ? inputSearch.dataset.productId : null;
        const quantity = parseInt(row.querySelector(".quantity-input").value);

        if (product_id && quantity > 0) {
            items.push({
                product_id: product_id,
                quantity: quantity
            });
        }
    });

    if (items.length === 0) {
        alert("Vui lòng chọn ít nhất một sản phẩm hợp lệ từ danh sách!");
        return;
    }

    // Nếu thỏa mãn tất cả điều kiện thì mới gọi API
    try {
        const res = await fetch("/api/orders", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                customer_id,
                shipping_address,
                total_amount,
                items
            })
        });

        const result = await res.json();

        if (!result.success) {
            throw new Error(result.message || "Lỗi server");
        }

        alert("Tạo đơn thành công!");
        location.reload();

    } catch (err) {
        console.error(err);
        alert("Tạo đơn thất bại: " + err.message);
    }
});

// CLOSE MODAL
closeCreateBtns.forEach(btn => {
    btn.addEventListener("click", () => {
        createModal.classList.add("hidden");
    });
});

window.addEventListener("click", (e) => {
    if (e.target === createModal) {
        createModal.classList.add("hidden");
    }
});

async function loadCustomers() {
    try {
        const res = await fetch("/api/sale/customers", {
            credentials: "include"
        });

        const result = await res.json();

        if (!result.success) {
            throw new Error(result.message || "API lỗi");
        }

        const customers = result.customers || [];
        const select = document.getElementById("customerSelect");

        select.innerHTML = '<option value="">-- Chọn khách hàng --</option>';

        customers.forEach(c => {
            const option = document.createElement("option");
            option.value = c.customer_id; 
            option.textContent = c.company_name || "Không tên"; 

            select.appendChild(option);
        });

    } catch (err) {
        console.error("Lỗi load khách hàng:", err);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const startDateInput = document.getElementById('filterStartDate');
    const endDateInput = document.getElementById('filterEndDate');
    const customerInput = document.getElementById('filterCustomerInput'); // Đã đổi sang Input
    const btnClearFilters = document.getElementById('btnClearFilters');
    const orderRows = document.querySelectorAll('.order-row');

    let currentStatusFilter = 'ALL'; 

    document.querySelectorAll('.stat-card').forEach(card => {
        card.addEventListener('click', () => {
            currentStatusFilter = card.getAttribute('data-filter') || 'ALL';
            applyAllFilters(); 
        });
    });

    // HÀM LỌC TỔNG HỢP ĐÃ SỬA LOGIC NGÀY VÀ CÁCH CHUNG KHỚP TÊN KHÁCH HÀNG
    function applyAllFilters() {
        const startDateVal = startDateInput.value ? new Date(startDateInput.value) : null;
        const endDateVal = endDateInput.value ? new Date(endDateInput.value) : null;
        const searchCustomer = customerInput.value.trim().toLowerCase(); // Chuyển chữ thường để tìm kiếm không phân biệt hoa thường

        if (startDateVal) startDateVal.setHours(0, 0, 0, 0);
        if (endDateVal) endDateVal.setHours(23, 59, 59, 999);

        orderRows.forEach(row => {
            const rowStatus = row.getAttribute('data-status');
            const rowCustomer = row.querySelector('td:nth-child(2)').textContent.trim().toLowerCase();
            
            const rowDateText = row.querySelector('td:nth-child(4)').textContent.trim(); // DD/MM/YYYY
            const [day, month, year] = rowDateText.split('/');
            const rowDate = new Date(`${year}-${month}-${day}`);
            rowDate.setHours(0, 0, 0, 0);

            // 1. Kiểm tra trạng thái tab
            const matchStatus = (currentStatusFilter === 'ALL' || rowStatus === currentStatusFilter);
            
            // 2. Kiểm tra khách hàng: Chứa từ khóa gõ vào (gõ một phần tên vẫn tìm ra)
            const matchCustomer = (!searchCustomer || rowCustomer.includes(searchCustomer));
            
            // 3. LOGIC NGÀY THÔNG MINH MỚI:
            let matchDate = true;
            if (startDateVal && endDateVal) {
                // Trường hợp 1: Chọn cả từ ngày và đến ngày -> Lọc theo khoảng
                matchDate = (rowDate >= startDateVal && rowDate <= endDateVal);
            } else if (startDateVal && !endDateVal) {
                // Trường hợp 2: CHỈ CHỌN ô đầu tiên -> Code hiểu là muốn xem ĐÚNG NGÀY ĐÓ
                matchDate = (rowDate.getTime() === startDateVal.getTime());
            } else if (!startDateVal && endDateVal) {
                // Trường hợp 3: Chỉ chọn ô đến ngày -> Xem tất cả đơn từ trước tới ngày đó
                matchDate = (rowDate <= endDateVal);
            }

            // Kết hợp tất cả điều kiện để ẩn / hiện dòng
            if (matchStatus && matchCustomer && matchDate) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });
    }

    // Lắng nghe sự kiện thay đổi
    startDateInput.addEventListener('change', applyAllFilters);
    endDateInput.addEventListener('change', applyAllFilters);
    
    // input: Khi gõ text đến đâu bảng lập tức lọc real-time đến đấy, không cần nhấn Enter
    customerInput.addEventListener('input', applyAllFilters);

    // Reset bộ lọc
    btnClearFilters.addEventListener('click', () => {
        startDateInput.value = '';
        endDateInput.value = '';
        customerInput.value = '';
        applyAllFilters();
    });
});

document.addEventListener('DOMContentLoaded', () => {
    // Đảm bảo các phần tử đã tồn tại trong DOM
    const regionSelect = document.getElementById('regionSelect');
    const customerSelect = document.getElementById('customerSelect');
    
    if (!regionSelect || !customerSelect) {
        console.error("Không tìm thấy thẻ select! Kiểm tra lại ID trong HTML.");
        return;
    }
    
    let localCustomers = [];

    async function loadCustomersAndRegions() {
        try {
            const response = await fetch('/api/sale/customers', { credentials: 'include' });
            const data = await response.json();
            
            localCustomers = data.customers || [];
            console.log("Dữ liệu khách hàng:", localCustomers);

            const uniqueRegions = new Set();
            
            localCustomers.forEach(c => {
                // KIỂM TRA CẢ HAI TRƯỜNG DỮ LIỆU ĐỂ TRÁNH LỖI undefined
                const addr = c.address || c.company_address || ""; 
                if (addr) {
                    const parts = addr.split(',');
                    const reg = parts[parts.length - 1].trim();
                    if (reg) uniqueRegions.add(reg);
                }
            });

            // Đổ dữ liệu vào ô Khu vực
            regionSelect.innerHTML = '<option value="">-- Tất cả khu vực --</option>';
            Array.from(uniqueRegions).sort().forEach(region => {
                const option = document.createElement('option');
                option.value = region;
                option.textContent = region;
                regionSelect.appendChild(option);
            });

            updateCustomerDropdown(""); // Hiển thị tất cả ban đầu

        } catch (err) {
            console.error("Lỗi:", err);
        }
    }

    function updateCustomerDropdown(selectedRegion) {
        customerSelect.innerHTML = '<option value="">-- Chọn khách hàng --</option>';

        const filteredCustomers = localCustomers.filter(item => {
            if (!selectedRegion) return true;
            const addr = item.address || item.company_address || "";
            return addr.includes(selectedRegion);
        });

        filteredCustomers.forEach(item => {
            const option = document.createElement('option');
            option.value = item.customer_id;
            // Hiển thị tên công ty
            option.textContent = item.company_name || "Không tên";
            customerSelect.appendChild(option);
        });
    }

    loadCustomersAndRegions();

    regionSelect.addEventListener('change', (e) => {
        updateCustomerDropdown(e.target.value);
    });

    const openBtn = document.getElementById('openCreateOrder');
    if (openBtn) {
        openBtn.addEventListener('click', () => {
            regionSelect.value = "";
            updateCustomerDropdown("");
        });
    }
});