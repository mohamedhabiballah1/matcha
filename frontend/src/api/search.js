import { apiRequest } from './client';

export const searchAPI = {
  search: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/search?${query}`);
  },
  getFilterOptions: () => apiRequest('/search/filters'),
};
