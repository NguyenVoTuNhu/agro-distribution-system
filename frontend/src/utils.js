export function formatCurrency(value) {
  if (typeof value === 'number') {
    return value.toLocaleString('vi-VN', {
      style: 'currency',
      currency: 'VND',
      maximumFractionDigits: 0,
    });
  }

  if (typeof value === 'string' && value.match(/^\d+$/)) {
    return Number(value).toLocaleString('vi-VN', {
      style: 'currency',
      currency: 'VND',
      maximumFractionDigits: 0,
    });
  }

  return value || '';
}

export function safeText(value) {
  return String(value ?? '');
}

export function showAlert(message, type = 'success') {
  const alertId = 'app-alert';
  const existing = document.getElementById(alertId);
  if (existing) {
    existing.remove();
  }

  const alert = document.createElement('div');
  alert.id = alertId;
  alert.className = `alert alert-${type} alert-dismissible fade show m-3`;
  alert.setAttribute('role', 'alert');
  alert.innerHTML = `
    ${message}
    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
  `;

  document.body.prepend(alert);
  setTimeout(() => alert.classList.remove('show'), 4500);
}
