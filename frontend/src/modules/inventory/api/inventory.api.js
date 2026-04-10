import apiClient from '../../../services/apiClient';

export function fetchInventory() {
  return apiClient.get('/inventory');
}

export function createInventoryRequest(payload) {
  return apiClient.post('/inventory/requests', payload);
}
