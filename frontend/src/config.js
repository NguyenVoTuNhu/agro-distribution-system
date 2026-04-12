const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  `${backendUrl.replace(/\/$/, '')}/api`;

export const routes = {
  login: '#/login',
  products: '#/products',
  productDetail: (id) => `#/products/${id}`,
};