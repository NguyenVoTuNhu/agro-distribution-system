import apiClient from '../../../services/apiClient';

export function fetchOrders() {
  return apiClient.get('/orders');
}

export function fetchOrderById(id) {
  return apiClient.get(`/orders/${id}`);
}

export function createOrder(payload) {
  return apiClient.post('/orders', payload);
}
