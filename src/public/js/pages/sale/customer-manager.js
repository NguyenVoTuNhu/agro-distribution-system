let customers = [];

/* ================= FETCH ================= */
async function fetchCustomers() {

    try {

        const response = await fetch('/api/sale/customers', {
            credentials: 'include'
        });

        const result = await response.json();

        if (!result.success) {
            throw new Error(result.message || 'Lỗi API');
        }

        customers = result.customers || [];

        renderCustomers(customers);
        updateStats(customers);

    } catch (err) {

        console.error(err);

        document.getElementById('customerTableBody').innerHTML = `
            <tr>
                <td colspan="7" class="empty">
                    ${err.message}
                </td>
            </tr>
        `;
    }
}

/* ================= STATS ================= */
function updateStats(data = []) {

    const totalEl = document.getElementById('totalCustomers');
    const debtEl = document.getElementById('totalDebt');

    if (totalEl) {
        totalEl.textContent = data.length;
    }

    const totalDebt = data.reduce(
        (sum, c) => sum + Number(c.current_debt || 0),
        0
    );

    if (debtEl) {
        debtEl.textContent = formatCurrency(totalDebt);
    }
}

/* ================= SEARCH ================= */
document.getElementById('searchInput')?.addEventListener('keyup', e => {

    const keyword = e.target.value.toLowerCase();

    const filtered = customers.filter(c =>
        (c.address || '').toLowerCase().includes(keyword)
    );

    renderCustomers(filtered);
});

/* ================= MODAL ================= */
const modal = document.getElementById('createModal');
const openBtn = document.getElementById('openCreateModal');
const closeBtn = document.getElementById('closeModal');

openBtn?.addEventListener('click', () => {
    modal.classList.add('active');
});

closeBtn?.addEventListener('click', () => {
    modal.classList.remove('active');
});

modal?.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.classList.remove('active');
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        modal.classList.remove('active');
    }
});

/* ================= CREATE API ================= */
async function createCustomer(payload) {

    const response = await fetch('/api/sale/customers', {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(result.message || 'Tạo khách hàng thất bại');
    }

    return result;
}

/* ================= VALIDATION ================= */
function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePhone(phone) {
    return /^(0|\+84)[0-9]{9,10}$/.test(phone);
}

function validateRequired(value) {
    return value && value.toString().trim().length > 0;
}

function validateCreditLimit(value) {
    const num = Number(value);
    return !isNaN(num) && num >= 0;
}

/* ================= CREATE CUSTOMER (EVENT) ================= */
document.getElementById('createCustomerForm')?.addEventListener('submit', async e => {

    e.preventDefault();

    try {

        const email = document.getElementById('email').value.trim();
        const fullName = document.getElementById('fullName')?.value?.trim();
        const phone = document.getElementById('phoneNumber')?.value?.trim();
        const gender = document.getElementById('gender')?.value;
        const dob = document.getElementById('dob')?.value;

        const companyName = document.getElementById('companyName').value.trim();
        const taxCode = document.getElementById('taxCode')?.value?.trim();

        const address = document.getElementById('address').value.trim();
        const creditLimit = document.getElementById('creditLimit').value;

        /* ================= VALIDATION ================= */

        if (!validateRequired(email)) {
            throw new Error("Email không được để trống");
        }

        if (!validateEmail(email)) {
            throw new Error("Email không hợp lệ");
        }

        if (phone && !validatePhone(phone)) {
            throw new Error("Số điện thoại không hợp lệ");
        }

        if (!validateRequired(companyName)) {
            throw new Error("Tên công ty không được để trống");
        }

        if (!validateCreditLimit(creditLimit)) {
            throw new Error("Hạn mức tín dụng không hợp lệ");
        }

        /* ================= PAYLOAD ================= */

        const body = {
            email,

            full_name: fullName || null,
            phone_number: phone || null,
            gender: gender || 'hidden',
            date_of_birth: dob || null,

            company_name: companyName,
            tax_code: taxCode || null,

            address: address || null,
            credit_limit: Number(creditLimit)
        };

        /* ================= CALL API ================= */

        await createCustomer(body);

        modal.classList.remove('active');
        e.target.reset();

        showToast('Tạo khách hàng thành công!', 'success');

        fetchCustomers();

    } catch (err) {
        console.error(err);
        showToast(err.message, 'error');
    }
});
/* ================= RENDER TABLE ================= */
function renderCustomers(data = []) {

    const tbody = document.getElementById('customerTableBody');

    if (!tbody) return;

    if (!data.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="empty">
                    Không có khách hàng
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = data.map(c => `
        <tr>
            <td>KH-${c.customer_id}</td>
            <td>${c.tax_code}</td>
            <td>${c.company_name || '-'}</td>
            <td>${c.address || '-'}</td>
            <td>${c.email || '-'}</td>

            <td class="debt">
                ${formatCurrency(c.current_debt || 0)}
            </td>

            <td>
                <span class="badge ${c.is_active ? 'active' : 'inactive'}">
                    ${c.is_active ? 'ACTIVE' : 'INACTIVE'}
                </span>
            </td>
            
            <td>
            
                <div class="actions">

                    <button class="edit-btn" data-id="${c.customer_id}">
                        Sửa
                    </button>

                    <button class="delete-btn" data-id="${c.user_id}">
                        Xóa
                    </button>

                </div>
                
            </td>



        </tr>
    `).join('');
}

/* ================= DELETE CUSTOMER ================= */


/* ================= DELETE CUSTOMER ================= */

document.addEventListener('click', async (e) => {

    if (!e.target.classList.contains('delete-btn')) {
        return;
    }

    const userId = e.target.dataset.id;

    const confirmDelete = confirm(
        'Bạn có chắc muốn xóa khách hàng này?'
    );

    if (!confirmDelete) return;

    try {

        const response = await fetch(
            `/api/sale/customers/${userId}`,
            {
                method: 'DELETE',
                credentials: 'include'
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || 'Xóa thất bại'
            );
        }

        showToast(
            'Xóa khách hàng thành công!',
            'success'
        );

        await fetchCustomers();

    } catch (err) {

        console.error(err);

        showToast(
            err.message || 'Có lỗi xảy ra',
            'error'
        );
    }
});
/* ================= HELPERS ================= */
function formatCurrency(value) {
    return Number(value || 0).toLocaleString('vi-VN', {
        style: 'currency',
        currency: 'VND'
    });
}

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;

    document.body.appendChild(toast);

    setTimeout(() => toast.classList.add('show'), 10);

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

/* ================= INIT ================= */
document.addEventListener('DOMContentLoaded', fetchCustomers);