import apiClient from '../../../services/apiClient';

export function login(payload) {
  return apiClient.post('/auth/login', payload);
}

export function getProfile() {
  return apiClient.get('/auth/profile');
}

export function changePassword(payload) {
  return apiClient.post('/auth/change-password', payload);
}
