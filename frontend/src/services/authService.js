import apiClient from './apiClient';

export const authService = {
  login: (payload) => apiClient.post('/auth/login', payload),
  logout: () => Promise.resolve(),
  changePassword: (payload) => apiClient.post('/auth/change-password', payload),
  getProfile: () => apiClient.get('/auth/profile'),
};
