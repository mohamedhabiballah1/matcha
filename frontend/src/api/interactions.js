import { apiRequest } from './client';

export const interactionAPI = {
  viewProfile: (userId) => apiRequest(`/interactions/view/${userId}`),
  like: (userId) => apiRequest(`/interactions/like/${userId}`, { method: 'POST' }),
  unlike: (userId) => apiRequest(`/interactions/like/${userId}`, { method: 'DELETE' }),
  block: (userId) => apiRequest(`/interactions/block/${userId}`, { method: 'POST' }),
  unblock: (userId) => apiRequest(`/interactions/block/${userId}`, { method: 'DELETE' }),
  report: (userId, reason) =>
    apiRequest(`/interactions/report/${userId}`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),
  getVisitors: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/interactions/visitors?${query}`);
  },
  getMatches: () => apiRequest('/interactions/matches'),
  getLikedBy: () => apiRequest('/interactions/liked-by'),
  getBlocked: () => apiRequest('/interactions/blocked'),
};
