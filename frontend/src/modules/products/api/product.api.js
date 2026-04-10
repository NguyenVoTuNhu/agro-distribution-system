import apiClient from '../../../services/apiClient';

export function fetchProducts() {
  return apiClient.get('/products');
}

export function fetchProductById(id) {
  return apiClient.get(`/products/${id}`);
}

export function createProduct(payload) {
  return apiClient.post('/products', payload);
}
