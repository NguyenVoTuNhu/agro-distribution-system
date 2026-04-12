export function formatCurrency(value) {
  const number = Number(value);

  if (Number.isNaN(number)) return '';

  return number.toLocaleString('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  });
}

export function safeText(value) {
  return value === null || value === undefined ? '' : String(value);
}

/* ================== ALERT SYSTEM ================== */

let alertTimeout = null;

export function showAlert(message, type = 'success') {
  const alertId = 'app-alert';

  // remove old alert
  const existing = document.getElementById(alertId);
  if (existing) existing.remove();

  // clear timeout cũ nếu có
  if (alertTimeout) clearTimeout(alertTimeout);

  const alert = document.createElement('div');
  alert.id = alertId;

  alert.style.position = 'fixed';
  alert.style.top = '20px';
  alert.style.right = '20px';
  alert.style.zIndex = '9999';
  alert.style.padding = '12px 16px';
  alert.style.borderRadius = '8px';
  alert.style.color = '#fff';
  alert.style.fontSize = '14px';
  alert.style.maxWidth = '300px';

  // màu theo type
  const colors = {
    success: '#28a745',
    error: '#dc3545',
    warning: '#ffc107',
    info: '#17a2b8',
  };

  alert.style.background = colors[type] || colors.success;

  alert.innerText = message;

  document.body.appendChild(alert);

  // auto remove
  alertTimeout = setTimeout(() => {
    alert.remove();
  }, 4000);
}