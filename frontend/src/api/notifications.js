import { apiRequest } from './client';

export const notificationAPI = {
  getNotifications: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/notifications?${query}`);
  },
  getUnreadCount: () => apiRequest('/notifications/unread'),
  markAsRead: (notificationId) => apiRequest(`/notifications/${notificationId}/read`, { method: 'PUT' }),
  markAllAsRead: () => apiRequest('/notifications/read-all', { method: 'PUT' }),
};
