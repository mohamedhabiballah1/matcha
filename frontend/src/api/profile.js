import { apiRequest } from './client';

export const profileAPI = {
  getProfile: () => apiRequest('/profile'),
  updateProfile: (data) => apiRequest('/profile', { method: 'PUT', body: JSON.stringify(data) }),
  updateLocation: (data) => apiRequest('/profile/location', { method: 'PUT', body: JSON.stringify(data) }),
  getTags: () => apiRequest('/profile/tags'),
  updateTags: (tags) => apiRequest('/profile/tags', { method: 'PUT', body: JSON.stringify({ tags }) }),
  searchTags: (q) => apiRequest(`/profile/tags/search?q=${encodeURIComponent(q)}`),
  uploadPicture: (formData) => apiRequest('/profile/pictures', { method: 'POST', body: formData }),
  setProfilePicture: (pictureId) => apiRequest(`/profile/pictures/${pictureId}/profile`, { method: 'PUT' }),
  deletePicture: (pictureId) => apiRequest(`/profile/pictures/${pictureId}`, { method: 'DELETE' }),
};
