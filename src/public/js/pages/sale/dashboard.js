class SaleDashboard {

    constructor() {
        this.data = window.dashboardData || {};
        this.init();
    }
init() {
    console.log('Dashboard Data:', this.data);

    this.renderStats();
    this.renderLogs();
    this.renderLowStock();
    this.bindEvents();
}

renderStats() {

    // FIX
    const stats = this.data.stats || {};

    const revenueEl = document.getElementById('totalRevenue');
    const customerEl = document.getElementById('totalCustomers');
    const pendingEl = document.getElementById('pendingOrders');

    if (revenueEl) {
        revenueEl.textContent =
            Number(stats.revenue || 0)
                .toLocaleString('vi-VN') + ' đ';
    }

    if (customerEl) {
        // FIX
        customerEl.textContent = stats.totalCustomers || 0;
    }

    if (pendingEl) {
        pendingEl.textContent = stats.pendingOrders || 0;
    }
}

    renderLogs() {

        const logs = this.data.logs || [];
        const container = document.getElementById('logsContainer');

        if (!container) return;

        container.innerHTML = logs.length
            ? logs.map(log => `
                <div class="activity-item">
                    <h4>Đơn hàng #${log.order_id || '---'}</h4>
                    <p>${log.company_name || ''}</p>
                    <small>${log.status || ''}</small>
                </div>
            `).join('')
            : `<p>Chưa có đơn hàng</p>`;
    }

    renderLowStock() {

        const items = this.data.lowStock || [];
        const container = document.getElementById('lowStockContainer');

        if (!container) return;

        container.innerHTML = items.length
            ? items.map(item => `
                <div class="stock-item">
                    <span>${item.ProductName}</span>
                    <strong>Còn ${item.Quantity}</strong>
                </div>
            `).join('')
            : `<p>Không có sản phẩm sắp hết hàng</p>`;
    }

    bindEvents() {

        const refreshBtn =
            document.getElementById('refreshDashboard');

        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => {
                window.location.reload();
            });
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new SaleDashboard();
});