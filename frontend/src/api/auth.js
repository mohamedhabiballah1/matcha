import { apiRequest } from './client';

export const authAPI = {
  register: (data) => apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data) => apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),
  // Minimal current-user check (id/email/username/verified) - profileAPI.getProfile
  // is used for the full session bootstrap since it also carries the
  // fields needed to tell whether profile setup is complete.
  getProfile: () => apiRequest('/auth/profile'),
  getSocketToken: () => apiRequest('/auth/socket-token'),
  verifyEmail: (token) => apiRequest(`/auth/verify-email?token=${encodeURIComponent(token)}`),
  forgotPassword: (email) => apiRequest('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (data) => apiRequest('/auth/reset-password', { method: 'POST', body: JSON.stringify(data) }),
};
