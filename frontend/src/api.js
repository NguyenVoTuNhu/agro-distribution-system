import { API_BASE_URL } from './config.js';
import { getAuthToken } from './state.js';

async function request(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers,
    ...options,
  });

  const text = await response.text();
  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch (parseError) {
      console.warn('Không parse JSON response:', parseError, text);
    }
  }

  if (!response.ok) {
    const message = data?.message || data?.error || response.statusText || 'Lỗi khi gọi API';
    throw new Error(message);
  }

  return data;
}

export function login(credentials) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export function getProducts() {
  return request('/products');
}

export function getProductById(id) {
  return request(`/products/${id}`);
}
